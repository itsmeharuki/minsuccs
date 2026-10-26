<?php

return [
    'driver' => env('CCS_CONTENT_DRIVER', 'statamic'),
    'collections_path' => env('CCS_CONTENT_PATH', base_path('content/collections')),
    'kinds' => ['pages', 'programs', 'faculty', 'announcements', 'news', 'events', 'gallery'],
];
