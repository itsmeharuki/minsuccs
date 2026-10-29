<?php

use Illuminate\Contracts\Console\Kernel;

[$script, $release, $destination, $publicRoot] = $argv + [null, null, null, null];
if (! is_dir($release) || ! is_dir(dirname($destination)) || ! is_dir($publicRoot)) {
    exit(1);
}
require $release.'/vendor/autoload.php';
$app = require $release.'/bootstrap/app.php';
$app->usePublicPath($publicRoot);
$app->make(Kernel::class)->bootstrap();
if (! $app->environment('production') || config('app.debug') || config('database.default') !== 'mysql' || ! config('app.key')) {
    throw new RuntimeException('Production MySQL configuration and an existing application key are required.');
}
$key = (string) config('app.key');
$bytes = str_starts_with($key, 'base64:') ? base64_decode(substr($key, 7), true) : $key;
if (! is_string($bytes) || strlen($bytes) !== 32) {
    throw new RuntimeException('Production requires a valid AES-256 application key.');
}
$db = config('database.connections.mysql');
$quote = fn ($value) => '"'.str_replace(['\\', '"', "\n", "\r"], ['\\\\', '\\"', '\\n', '\\r'], (string) $value).'"';
$defaults = tempnam(dirname($destination), '.mysql-');
chmod($defaults, 0600);
try {
    $options = "[client]\nuser=".$quote($db['username'])."\npassword=".$quote($db['password'])."\nhost=".$quote($db['host'])."\nport=".(int) $db['port']."\ndefault-character-set=utf8mb4\n";
    if (! empty($db['unix_socket'])) {
        $options .= 'socket='.$quote($db['unix_socket'])."\n";
    }
    file_put_contents($defaults, $options, LOCK_EX);
    $command = ['mysqldump', '--defaults-extra-file='.$defaults, '--single-transaction', '--quick', '--skip-lock-tables', '--no-tablespaces', '--triggers', '--', $db['database']];
    $plain = $destination.'.partial';
    $process = proc_open($command, [0 => ['file', '/dev/null', 'r'], 1 => ['file', $plain, 'w'], 2 => ['pipe', 'w']], $pipes);
    if (! is_resource($process)) {
        throw new RuntimeException('Could not start database backup.');
    }
    chmod($plain, 0600);
    $error = stream_get_contents($pipes[2]);
    fclose($pipes[2]);
    if (proc_close($process) !== 0 || filesize($plain) === 0) {
        throw new RuntimeException('Database backup failed; check database privileges and the private deployment log. '.preg_replace('/password[^\s]*/i', '[redacted]', $error));
    }
    $input = fopen($plain, 'rb');
    $output = gzopen($destination, 'wb6');
    if (! $input || ! $output) {
        throw new RuntimeException('Could not create compressed backup.');
    }
    while (! feof($input)) {
        if (gzwrite($output, fread($input, 1048576)) === false) {
            throw new RuntimeException('Database backup write failed.');
        }
    }
    fclose($input);
    gzclose($output);
    chmod($destination, 0600);
    unlink($plain);
    echo "Private database backup completed.\n";
} finally {
    if (is_file($defaults)) {
        unlink($defaults);
    }
}
