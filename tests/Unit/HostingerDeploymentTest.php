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
}
