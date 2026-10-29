<?php

// Installed at the private <domain>/ccs-deploy/console.php, never public_html.
use Symfony\Component\Console\Input\ArgvInput;

define('LARAVEL_START', microtime(true));
$root = realpath(__DIR__);
$release = realpath(getenv('CCS_DEPLOY_RELEASE') ?: $root.'/current');
if (! $release || ! str_starts_with($release, $root.'/releases/')) {
    fwrite(STDERR, "Invalid production release path.\n");
    exit(1);
}
require $release.'/vendor/autoload.php';
$app = require $release.'/bootstrap/app.php';
$app->usePublicPath(dirname($root).'/public_html');
exit($app->handleCommand(new ArgvInput));
