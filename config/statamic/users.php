<?php

$config = require base_path('vendor/statamic/cms/config/users.php');
$config['repository'] = 'ccs';
$config['repositories']['ccs'] = ['driver' => 'ccs'];
$config['passwords'] = ['resets' => 'users', 'activations' => 'users'];
$config['wizard_invitation'] = false;
$config['impersonate']['enabled'] = false;

return $config;
