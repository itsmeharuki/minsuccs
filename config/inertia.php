<?php

return [
    'testing' => [
        'ensure_pages_exist' => true,
        // Linux is case-sensitive; the application uses resources/js/pages.
        'page_paths' => [resource_path('js/pages')],
        'page_extensions' => ['js', 'jsx', 'ts', 'tsx', 'vue', 'svelte'],
    ],
];
