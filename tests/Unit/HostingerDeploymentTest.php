<?php

namespace Tests\Unit;

use Illuminate\Filesystem\Filesystem;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Process\Process;
use Symfony\Component\Yaml\Yaml;

class HostingerDeploymentTest extends TestCase
{
    private string $directory;

    protected function setUp(): void
    {
        $this->directory = sys_get_temp_dir().'/ccs-deploy-test-'.bin2hex(random_bytes(8));
        mkdir($this->directory.'/release/resources/blueprints', 0750, true);
        mkdir($this->directory.'/shared', 0750, true);
    }

    protected function tearDown(): void
    {
        (new Filesystem)->deleteDirectory($this->directory);
    }

    private function sync(string $mode): Process
    {
        $process = new Process([PHP_BINARY, dirname(__DIR__, 2).'/deploy/hostinger/sync-schemas.php', $this->directory.'/release', $this->directory.'/shared', $mode]);
        $process->run();

        return $process;
    }

    public function test_configured_mysql_is_migrated_even_while_public_only_mode_is_enabled(): void
    {
        $root = dirname(__DIR__, 2);
        $environment = [
            'APP_ENV' => 'production', 'APP_DEBUG' => 'false',
            'APP_KEY' => 'base64:'.base64_encode(random_bytes(32)),
            'APP_CONFIG_CACHE' => $this->directory.'/absent-config.php',
            'CCS_PUBLIC_ONLY' => 'true', 'DB_CONNECTION' => 'mysql', 'DB_URL' => '',
            'DB_DATABASE' => 'synthetic_deployment_test', 'DB_USERNAME' => 'synthetic',
            'DB_PASSWORD' => 'synthetic-test-only',
        ];
        $command = [PHP_BINARY, $root.'/deploy/hostinger/deployment-mode.php', $root, $root.'/public', 'database'];
        $configured = new Process($command, $root, $environment);
        $configured->run();
        $this->assertTrue($configured->isSuccessful(), $configured->getErrorOutput());
        $this->assertSame('mysql', $configured->getOutput());

        $unconfigured = new Process($command, $root, [...$environment, 'DB_PASSWORD' => '']);
        $unconfigured->run();
        $this->assertTrue($unconfigured->isSuccessful(), $unconfigured->getErrorOutput());
        $this->assertSame('none', $unconfigured->getOutput());

        $portal = new Process($command, $root, [...$environment, 'CCS_PUBLIC_ONLY' => 'false', 'DB_PASSWORD' => '']);
        $portal->run();
        $this->assertFalse($portal->isSuccessful(), $portal->getOutput().$portal->getErrorOutput());
    }

    public function test_schema_check_is_read_only_and_first_apply_initializes_the_schema(): void
    {
        file_put_contents($this->directory.'/release/resources/blueprints/site.yaml', 'version one');
        $this->assertTrue($this->sync('check')->isSuccessful());
        $this->assertFileDoesNotExist($this->directory.'/shared/resources/blueprints/site.yaml');
        $this->assertTrue($this->sync('apply')->isSuccessful());
        $this->assertSame('version one', file_get_contents($this->directory.'/shared/resources/blueprints/site.yaml'));
    }

    public function test_owner_schema_edits_are_preserved_when_the_code_schema_is_unchanged(): void
    {
        file_put_contents($this->directory.'/release/resources/blueprints/site.yaml', 'version one');
        $this->assertTrue($this->sync('apply')->isSuccessful());
        file_put_contents($this->directory.'/shared/resources/blueprints/site.yaml', 'owner edit');
        $this->assertTrue($this->sync('apply')->isSuccessful());
        $this->assertSame('owner edit', file_get_contents($this->directory.'/shared/resources/blueprints/site.yaml'));
    }

    public function test_conflicting_owner_and_code_edits_fail_without_overwriting_live_schema(): void
    {
        file_put_contents($this->directory.'/release/resources/blueprints/site.yaml', 'version one');
        $this->assertTrue($this->sync('apply')->isSuccessful());
        file_put_contents($this->directory.'/shared/resources/blueprints/site.yaml', 'owner edit');
        file_put_contents($this->directory.'/release/resources/blueprints/site.yaml', 'new code');
        $this->assertFalse($this->sync('apply')->isSuccessful());
        $this->assertSame('owner edit', file_get_contents($this->directory.'/shared/resources/blueprints/site.yaml'));
    }

    public function test_reviewed_live_schema_can_converge_before_a_following_code_update(): void
    {
        $schema = '/resources/blueprints/site.yaml';
        file_put_contents($this->directory.'/release'.$schema, 'version one');
        $this->assertTrue($this->sync('apply')->isSuccessful());
        file_put_contents($this->directory.'/shared'.$schema, 'reviewed server edit');
        file_put_contents($this->directory.'/release'.$schema, 'reviewed server edit');
        $this->assertTrue($this->sync('check')->isSuccessful());
        $this->assertTrue($this->sync('apply')->isSuccessful());
        file_put_contents($this->directory.'/release'.$schema, 'reviewed server edit plus code update');
        $this->assertTrue($this->sync('check')->isSuccessful());
        $this->assertTrue($this->sync('apply')->isSuccessful());
        $this->assertSame('reviewed server edit plus code update', file_get_contents($this->directory.'/shared'.$schema));
    }

    public function test_code_schema_updates_apply_when_live_schema_matches_the_previous_release(): void
    {
        file_put_contents($this->directory.'/release/resources/blueprints/site.yaml', 'version one');
        $this->assertTrue($this->sync('apply')->isSuccessful());
        file_put_contents($this->directory.'/release/resources/blueprints/site.yaml', 'new code');
        $this->assertTrue($this->sync('apply')->isSuccessful());
        $this->assertSame('new code', file_get_contents($this->directory.'/shared/resources/blueprints/site.yaml'));
    }

    public function test_workflow_is_main_only_serialized_and_uses_pinned_actions(): void
    {
        $workflow = Yaml::parseFile(dirname(__DIR__, 2).'/.github/workflows/deploy-hostinger.yml');
        $this->assertSame(['main'], $workflow['on']['push']['branches']);
        $this->assertFalse($workflow['concurrency']['cancel-in-progress']);
        foreach ($workflow['jobs']['deploy']['steps'] as $step) {
            if (isset($step['uses'])) {
                $this->assertMatchesRegularExpression('/@[a-f0-9]{40}$/', $step['uses']);
            }
        }
    }

    public function test_packaged_collection_definitions_sync_without_copying_entries_or_markers(): void
    {
        $seed = $this->directory.'/release/.content-seed/collections';
        mkdir($seed.'/research-extension', 0750, true);
        file_put_contents($seed.'/research-extension.yaml', 'title: Research');
        file_put_contents($seed.'/research-extension/sample.md', 'packaged sample');
        file_put_contents($seed.'/.website-initialized', 'packaged marker');
        $target = $this->directory.'/shared/content/collections';
        mkdir($target.'/research-extension', 0750, true);
        file_put_contents($target.'/research-extension/sample.md', 'owner entry');

        $this->assertTrue($this->sync('check')->isSuccessful());
        $this->assertFileDoesNotExist($target.'/research-extension.yaml');
        $this->assertTrue($this->sync('apply')->isSuccessful());
        $this->assertSame('title: Research', file_get_contents($target.'/research-extension.yaml'));
        $this->assertSame('owner entry', file_get_contents($target.'/research-extension/sample.md'));
        $this->assertFileDoesNotExist($target.'/.website-initialized');

        file_put_contents($target.'/research-extension.yaml', 'title: Owner edit');
        $this->assertTrue($this->sync('apply')->isSuccessful());
        $this->assertSame('title: Owner edit', file_get_contents($target.'/research-extension.yaml'));
        file_put_contents($seed.'/research-extension.yaml', 'title: Conflicting code edit');
        $this->assertFalse($this->sync('check')->isSuccessful());
        $this->assertSame('title: Owner edit', file_get_contents($target.'/research-extension.yaml'));
    }
}
