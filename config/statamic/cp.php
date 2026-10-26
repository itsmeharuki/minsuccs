<?php

$config = require base_path('vendor/statamic/cms/config/cp.php');
$config['route'] = 'cp';
$config['auth'] = ['enabled' => false, 'redirect_to' => '/login'];
$config['start_page'] = 'utilities/college-overview';
$config['widgets'] = [];

return $config;
