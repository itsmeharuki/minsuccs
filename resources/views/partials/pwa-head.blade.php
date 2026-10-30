<meta name="theme-color" content="#176B46">
<link rel="manifest" href="/assets/pwa/manifest.webmanifest">
<link rel="apple-touch-icon" href="/assets/pwa/apple-touch-icon.png">
<meta name="apple-mobile-web-app-title" content="MinSU CCS">
<meta name="csrf-token" content="{{ csrf_token() }}">
<script src="{{ asset('assets/js/pwa.js') }}?v={{ filemtime(public_path('assets/js/pwa.js')) }}" defer></script>
