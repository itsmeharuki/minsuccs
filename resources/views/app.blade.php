<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
    <meta name="theme-color" content="#F4C542">
    <meta name="description" content="{{ data_get($page, 'props.site.home.description', '') }}">
    @if ($icon = data_get($page, 'props.site.branding.departmentLogo.url'))
        <link rel="icon" href="{{ $icon }}">
    @endif
    @viteReactRefresh
    @vite('resources/js/app.tsx')
    @inertiaHead
</head>
<body>@inertia</body>
</html>
