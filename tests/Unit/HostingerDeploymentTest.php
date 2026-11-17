<?php

namespace Tests\Unit;

use Illuminate\Filesystem\Filesystem;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Process\ExecutableFinder;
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

    public function test_ssh_transfer_retries_transport_failures_with_a_limit_and_preserves_command_arguments(): void
    {
        $bash = is_file('C:/Program Files/Git/bin/bash.exe') ? 'C:/Program Files/Git/bin/bash.exe' : (new ExecutableFinder)->find('bash');
        if (! $bash) {
            $this->markTestSkipped('Bash is required for deployment transport checks.');
        }
        $helper = str_replace('\\', '/', dirname(__DIR__, 2).'/deploy/hostinger/ssh-retry.sh');
        $fixture = $this->directory.'/retry-test.sh';
        file_put_contents($fixture, <<<'BASH'
#!/usr/bin/env bash
set -euo pipefail
source "$1"
attempts=0
delays=''
sleep() { delays+=" $1"; }
upload() {
    attempts=$((attempts + 1))
    [[ "$1" == 'path with spaces' && "$2" == 'literal $value' ]] || return 99
    if [[ "$MODE" == recover ]] && (( attempts == 3 )); then return 0; fi
    return "$FAILURE"
}
status=0
retry_ssh_transfer 'Synthetic upload' upload 'path with spaces' 'literal $value' || status=$?
printf '%s|%s|%s' "$attempts" "$status" "$delays"
exit "$status"
BASH);
        foreach ([['recover', '255', 0, '3|0| 10 20'], ['fail', '255', 255, '4|255| 10 20 30'], ['fail', '1', 1, '1|1|']] as [$mode, $failure, $status, $expected]) {
            $process = new Process([$bash, str_replace('\\', '/', $fixture), $helper], null, ['MODE' => $mode, 'FAILURE' => $failure]);
            $process->run();
            $this->assertSame($status, $process->getExitCode(), $process->getErrorOutput());
            $this->assertSame($expected, $process->getOutput());
        }
    }

    public function test_workflow_retries_only_preparation_and_uploads_and_keeps_host_verification(): void
    {
        $workflow = Yaml::parseFile(dirname(__DIR__, 2).'/.github/workflows/deploy-hostinger.yml');
        $transfer = collect($workflow['jobs']['deploy']['steps'])->firstWhere('name', 'Transfer and deploy with pinned SSH host identity')['run'];
        $this->assertStringContainsString('StrictHostKeyChecking=yes', $transfer);
        $this->assertStringContainsString('IdentitiesOnly=yes', $transfer);
        $this->assertStringContainsString('ControlMaster=auto', $transfer);
        $this->assertStringContainsString('ConnectTimeout=20', $transfer);
        $this->assertSame(3, substr_count($transfer, 'retry_ssh_transfer '));
        $this->assertStringContainsString('ssh "${SSH[@]}" -p 65002 "$REMOTE" "bash ', $transfer);
        $this->assertStringNotContainsString('retry_ssh_transfer \'Deploy', $transfer);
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

    public function test_release_preview_data_cannot_replace_live_faculty_officers_or_uploads(): void
    {
        $seed = $this->directory.'/release/.content-seed';
        $shared = $this->directory.'/shared';
        foreach (['collections/faculty', 'globals/default'] as $directory) {
            mkdir($seed.'/'.$directory, 0750, true);
            mkdir($shared.'/content/'.$directory, 0750, true);
        }
        mkdir($shared.'/storage/app/public/editorial', 0750, true);
        file_put_contents($seed.'/collections/faculty.yaml', 'title: Faculty');
        file_put_contents($seed.'/collections/faculty/preview-only.md', 'Local preview faculty');
        file_put_contents($seed.'/globals/default/its.yaml', 'Local preview officer photos');
        file_put_contents($seed.'/globals/default/site.yaml', 'Local preview campus photo');
        $protected = [
            'content/collections/faculty/live-dean.md' => 'Reviewed live Dean with owner image reference',
            'content/globals/default/its.yaml' => 'Reviewed live officer photo references',
            'content/globals/default/site.yaml' => 'Reviewed live campus selection',
            'storage/app/public/editorial/live-portrait.png' => 'Synthetic existing uploaded image bytes',
        ];
        foreach ($protected as $path => $contents) {
            file_put_contents($shared.'/'.$path, $contents);
        }
        foreach (range(1, 2) as $attempt) {
            $this->assertTrue($this->sync('check')->isSuccessful());
            $this->assertTrue($this->sync('apply')->isSuccessful());
            foreach ($protected as $path => $contents) {
                $this->assertSame($contents, file_get_contents($shared.'/'.$path));
            }
            $this->assertFileDoesNotExist($shared.'/content/collections/faculty/preview-only.md');
        }
    }
}
