<?php

use Illuminate\Contracts\Console\Kernel;

[$script, $release, $publicRoot] = $argv;
require $release.'/vendor/autoload.php';
$app = require $release.'/bootstrap/app.php';
$app->usePublicPath($publicRoot);
$app->make(Kernel::class)->bootstrap();
if (! $app->environment('production') || config('app.debug') || ! config('app.key')) {
    fwrite(STDERR, "A private production environment and application key are required.\n");
    exit(1);
}
if (($argv[3] ?? null) === 'database') {
    $db = config('database.connections.mysql');
    $configured = config('database.default') === 'mysql'
        && filled($db['database']) && filled($db['username']) && filled($db['password']);
    if (! $configured && ! config('ccs_content.public_only')) {
        fwrite(STDERR, "Portal deployment requires configured production MySQL credentials.\n");
        exit(1);
    }
    echo $configured ? 'mysql' : 'none';
    exit(0);
}
if (config('ccs_content.public_only')) {
    if (config('session.driver') !== 'file' || config('cache.default') !== 'file' || config('ccs_content.driver') !== 'statamic') {
        fwrite(STDERR, "Public-only launch requires file sessions/cache and Statamic content.\n");
        exit(1);
    }
    echo 'public';
} else {
    echo 'portal';
}
