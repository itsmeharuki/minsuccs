<?php

$keyFile = storage_path('app/private/webpush.env');
$keys = is_file($keyFile) ? parse_ini_file($keyFile, false, INI_SCANNER_RAW) : [];

return [
    'subject' => env('VAPID_SUBJECT', env('APP_ENV') === 'local' ? 'mailto:'.env('MAIL_FROM_ADDRESS', 'hello@example.test') : null),
    'public_key' => env('VAPID_PUBLIC_KEY') ?: ($keys['VAPID_PUBLIC_KEY'] ?? null),
    'private_key' => env('VAPID_PRIVATE_KEY') ?: ($keys['VAPID_PRIVATE_KEY'] ?? null),
];
