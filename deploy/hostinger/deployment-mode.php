<?php

use Illuminate\Contracts\Console\Kernel;

[$script, $release, $publicRoot] = $argv;
require $release.'/vendor/autoload.php';
$app = require $release.'/bootstrap/app.php';
$app->usePublicPath($publicRoot);
$app->make(Kernel::class)->bootstrap();
if (! $app->environment('production') || config('app.debug') || ! config('app.key')) {
    throw new RuntimeException('A private production environment and application key are required.');
}
if (config('ccs_content.public_only')) {
    if (config('session.driver') !== 'file' || config('cache.default') !== 'file' || config('ccs_content.driver') !== 'statamic') {
        throw new RuntimeException('Public-only launch requires file sessions/cache and Statamic content.');
    }
    echo 'public';
} else {
    echo 'portal';
}
