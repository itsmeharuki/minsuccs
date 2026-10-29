<?php

use Illuminate\Http\Request;

define('LARAVEL_START', microtime(true));
$release = realpath(__DIR__.'/../ccs-deploy/current');
if (! $release || ! is_file($release.'/vendor/autoload.php')) {
    http_response_code(503);
    exit('Temporarily unavailable.');
}
if (file_exists($maintenance = $release.'/storage/framework/maintenance.php')) {
    require $maintenance;
}
require $release.'/vendor/autoload.php';
$app = require $release.'/bootstrap/app.php';
$app->usePublicPath(__DIR__);
$app->handleRequest(Request::capture());
