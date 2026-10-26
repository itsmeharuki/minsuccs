<?php

$config = require base_path('vendor/statamic/cms/config/routes.php');
$config['enabled'] = false;
$config['bindings'] = false;

return $config;
