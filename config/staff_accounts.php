<?php

return [
    'admin' => ['name' => env('CCS_CMS_ADMIN_NAME', 'CCS CMS'), 'email' => env('CCS_CMS_ADMIN_EMAIL'), 'password' => env('CCS_CMS_ADMIN_PASSWORD')],
    'super_admin' => ['name' => env('CCS_SUPER_ADMIN_NAME', 'CCS Administration'), 'email' => env('CCS_SUPER_ADMIN_EMAIL'), 'password' => env('CCS_SUPER_ADMIN_PASSWORD')],
    'fines' => ['name' => env('CCS_FINES_NAME', 'CCS Fines'), 'email' => env('CCS_FINES_EMAIL'), 'password' => env('CCS_FINES_PASSWORD')],
];
