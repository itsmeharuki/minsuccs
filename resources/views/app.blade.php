<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
    @include('partials.pwa-head')
    <link rel="stylesheet" href="{{ asset('assets/css/page-experience.css') }}?v={{ filemtime(public_path('assets/css/page-experience.css')) }}">
    <link rel="stylesheet" href="{{ asset('assets/css/student-workspace.css') }}?v={{ filemtime(public_path('assets/css/student-workspace.css')) }}">
    <script src="{{ asset('assets/js/page-experience.js') }}?v={{ filemtime(public_path('assets/js/page-experience.js')) }}" defer></script>
    <meta name="description" content="{{ data_get($page, 'props.site.home.description', '') }}">
    @if ($icon = data_get($page, 'props.site.branding.departmentLogo.url'))
        <link rel="icon" href="{{ $icon }}">
    @endif
    @if (data_get($page, 'props.site.home.video'))
        <link rel="preconnect" href="https://connect.facebook.net" crossorigin>
        <link rel="preconnect" href="https://www.facebook.com" crossorigin>
        <link rel="preload" as="script" href="https://connect.facebook.net/en_US/sdk.js">
    @endif
    @viteReactRefresh
    @vite('resources/js/app.tsx')
    @inertiaHead
</head>
<body>
    @include('partials.page-skeleton')
    @inertia
    <noscript><style>.ccs-page-skeleton{display:none!important}</style></noscript>
</body>
</html>
