<?php

return [
    'admin' => ['name' => env('CCS_CMS_ADMIN_NAME', 'CCS CMS'), 'email' => env('CCS_CMS_ADMIN_EMAIL'), 'password' => env('CCS_CMS_ADMIN_PASSWORD')],
    'super_admin' => ['name' => env('CCS_SUPER_ADMIN_NAME', 'CCS Administration'), 'email' => env('CCS_SUPER_ADMIN_EMAIL'), 'password' => env('CCS_SUPER_ADMIN_PASSWORD')],
    'society_treasurer' => ['name' => env('CCS_FINES_NAME', 'CCS Society Treasurer'), 'email' => env('CCS_FINES_EMAIL'), 'password' => env('CCS_FINES_PASSWORD')],
    'homeroom_treasurer' => ['name' => env('CCS_HOMEROOM_NAME', 'CCS Homeroom Treasurer'), 'email' => env('CCS_HOMEROOM_EMAIL'), 'password' => env('CCS_HOMEROOM_PASSWORD'), 'fines_year_level' => env('CCS_HOMEROOM_YEAR_LEVEL'), 'fines_section' => env('CCS_HOMEROOM_SECTION')],
];
