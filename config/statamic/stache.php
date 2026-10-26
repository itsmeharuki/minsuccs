<?php

$config = require base_path('vendor/statamic/cms/config/stache.php');
$path = env('CCS_CONTENT_PATH', base_path('content/collections'));
$config['stores']['collections']['directory'] = $path;
$config['stores']['entries']['directory'] = $path;
$config['stores']['entries']['indexes'] = ['released_at', 'expires_at', 'audience', 'is_archived', 'starts_at'];

return $config;
