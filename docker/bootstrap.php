<?php

use Database\Seeders\StaffAccountSeeder;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\DB;

require dirname(__DIR__).'/vendor/autoload.php';

umask(0077);
$private = dirname(__DIR__).'/storage/app/private/docker';
$lock = fopen($private.'/bootstrap.lock', 'c');
if (! $lock || ! flock($lock, LOCK_EX)) {
    throw new RuntimeException('Cannot lock Docker initialization.');
}
try {
    $database = getenv('DB_DATABASE');
    if (getenv('DB_CONNECTION') !== 'sqlite' || $database !== '/var/www/html/database/runtime/database.sqlite') {
        throw new RuntimeException('Docker bootstrap requires its dedicated SQLite database.');
    }
    $environment = $private.'/app.env';
    if (! file_exists($environment)) {
        if (file_exists($database) && filesize($database) > 0) {
            throw new RuntimeException('Existing SQLite database found without its application key. Restore the matching storage volume; no replacement key was generated.');
        }
        $key = getenv('APP_KEY') ?: 'base64:'.base64_encode(random_bytes(32));
        file_put_contents($environment, 'APP_KEY='.$key.PHP_EOL, LOCK_EX);
        chmod($environment, 0600);
    }
    if (! file_exists($database)) {
        touch($database);
        chmod($database, 0600);
    }
    $app = require dirname(__DIR__).'/bootstrap/app.php';
    $kernel = $app->make(Kernel::class);
    $kernel->bootstrap();
    // Persist browser-push identity alongside the application key, never in Git.
    if (! is_file(storage_path('app/private/webpush.env')) && ! config('webpush.public_key')) {
        if ($kernel->call('ccs:push-keys') !== 0) {
            throw new RuntimeException($kernel->output());
        }
    }
    foreach (['migrate' => ['--force' => true], 'ccs:check' => []] as $command => $arguments) {
        if ($kernel->call($command, $arguments) !== 0) {
            throw new RuntimeException($kernel->output());
        }
        echo $kernel->output();
    }
    $credentialsPath = $private.'/staff-credentials.json';
    if (! file_exists($credentialsPath)) {
        if (DB::table('users')->exists()) {
            throw new RuntimeException('Existing accounts found without Docker bootstrap credentials. Restore the complete storage volume; accounts were not changed.');
        }
        $credentials = [];
        foreach (['admin', 'super_admin', 'society_treasurer', 'homeroom_treasurer'] as $role) {
            $data = config('staff_accounts.'.$role);
            $credentials[$role] = [
                'fines_year_level' => $data['fines_year_level'] ?? null,
                'fines_section' => $data['fines_section'] ?? null,
                'name' => $data['name'],
                'email' => $data['email'] ?: ($role === 'admin' ? 'admin' : ($role === 'super_admin' ? 'superadmin' : ($role === 'society_treasurer' ? 'fines' : 'homeroom'))).'@minsuccs.test',
                'password' => $data['password'] ?: 'Ccs9!'.bin2hex(random_bytes(16)),
            ];
        }
        file_put_contents($credentialsPath, json_encode($credentials, JSON_PRETTY_PRINT | JSON_THROW_ON_ERROR).PHP_EOL, LOCK_EX);
        chmod($credentialsPath, 0600);
    }
    $credentials = json_decode(file_get_contents($credentialsPath), true, flags: JSON_THROW_ON_ERROR);
    if (isset($credentials['fines'])) {
        $credentials['society_treasurer'] = $credentials['fines'];
        unset($credentials['fines']);
        file_put_contents($credentialsPath, json_encode($credentials, JSON_PRETTY_PRINT | JSON_THROW_ON_ERROR).PHP_EOL, LOCK_EX);
    }
    $homeroom = config('staff_accounts.homeroom_treasurer');
    if (! isset($credentials['homeroom_treasurer']) && ! empty($homeroom['email']) && ! empty($homeroom['password'])) {
        $credentials['homeroom_treasurer'] = $homeroom;
        file_put_contents($credentialsPath, json_encode($credentials, JSON_PRETTY_PRINT | JSON_THROW_ON_ERROR).PHP_EOL, LOCK_EX);
    }
    foreach ($credentials as $role => $data) {
        config(['staff_accounts.'.$role => $data]);
    }
    DB::transaction(fn () => $app->make(StaffAccountSeeder::class)->run());
    foreach (['ccs:initialize-website', 'view:clear', 'statamic:stache:clear', 'statamic:stache:warm'] as $command) {
        if ($kernel->call($command) !== 0) {
            throw new RuntimeException($kernel->output());
        }
    }
    echo "Docker initialization complete. Show initial credentials with: docker compose --env-file .env.docker exec --user www-data app php docker/credentials.php\n";
} finally {
    flock($lock, LOCK_UN);
    fclose($lock);
}
