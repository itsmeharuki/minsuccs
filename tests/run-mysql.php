<?php

use Illuminate\Contracts\Console\Kernel;

// Creates and removes only its own randomly named test database. Never refreshes the application database.
require __DIR__.'/../vendor/autoload.php';
$app = require __DIR__.'/../bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();
if ($app->configurationIsCached()) {
    throw new RuntimeException('Clear the configuration cache before running isolated MySQL tests.');
}
$connection = config('database.connections.mysql');
$testDatabase = 'minsuccs_testing_cms_'.bin2hex(random_bytes(6));
if (! preg_match('/\Aminsuccs_testing_cms_[a-f0-9]{12}\z/', $testDatabase) || $testDatabase === $connection['database']) {
    throw new RuntimeException('Unsafe test database name.');
}
$pdo = new PDO('mysql:host='.$connection['host'].';port='.$connection['port'].';charset=utf8mb4', $connection['username'], $connection['password'], [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
$created = false;
$result = 1;
try {
    $pdo->exec('CREATE DATABASE `'.$testDatabase.'` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
    $created = true;
    $environment = array_merge(getenv(), [
        'APP_ENV' => 'testing', 'DB_CONNECTION' => 'mysql', 'DB_URL' => '',
        'DB_HOST' => (string) $connection['host'], 'DB_PORT' => (string) $connection['port'],
        'DB_DATABASE' => $testDatabase, 'DB_USERNAME' => $connection['username'], 'DB_PASSWORD' => $connection['password'],
        'CACHE_STORE' => 'array', 'SESSION_DRIVER' => 'array', 'BCRYPT_ROUNDS' => '4',
    ]);
    echo "Running against a newly created, isolated MySQL test database.\n";
    $process = proc_open([PHP_BINARY, 'vendor/phpunit/phpunit/phpunit'], [0 => STDIN, 1 => STDOUT, 2 => STDERR], $pipes, dirname(__DIR__), $environment);
    if (! is_resource($process)) {
        throw new RuntimeException('Could not start PHPUnit.');
    }
    $result = proc_close($process);
} finally {
    if ($created && preg_match('/\Aminsuccs_testing_cms_[a-f0-9]{12}\z/', $testDatabase) && $testDatabase !== $connection['database']) {
        $pdo->exec('DROP DATABASE `'.$testDatabase.'`');
        echo "Temporary MySQL database removed.\n";
    }
}
exit($result);
