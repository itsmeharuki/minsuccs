<?php

return [
    'require_delivery' => env('APP_ENV') !== 'testing',
    'otp_minutes' => 10,
    'otp_attempts' => 5,
    'resend_seconds' => 60,
    'emails_per_hour' => 5,
];
