@php
    $icons = [
        'dashboard' => 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
        'students' => 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8a4 4 0 0 0 0 8 M20 8v6 M17 11h6',
        'approvals' => 'M9 3H5v18h14V3h-4 M9 3v4h6V3z M8 14l3 3 5-6',
        'fines' => 'M6 3h12v18l-3-2-3 2-3-2-3 2z M9 8h6 M9 12h6',
        'audit-log' => 'M6 3h12v18H6z M9 8h6 M9 12h6 M9 16h4',
        'history' => 'M3 11a9 9 0 1 1 3 7 M3 4v7h7 M12 7v5l3 2',
        'accounts' => 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8a4 4 0 0 0 0 8 M18 8h4 M20 6v4',
        'settings' => 'M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8 M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M5 19l2-2 M17 7l2-2',
    ];
@endphp
<a class="administration-brand workspace-brand" href="{{ route($homeRoute) }}">
    <span class="workspace-brand-logo"><img src="{{ asset('assets/images/optimized/ccs-logo-128.webp') }}" width="42" height="42" alt="CCS department logo"></span>
    <span><strong>MinSU CCS</strong><small>{{ $areaLabel }} workspace</small></span>
</a>
<p class="workspace-caption">Workspace</p>
<nav class="workspace-navigation" aria-label="{{ $areaLabel }} navigation">
    @foreach($sections as $key => $label)
        @if($key === 'accounts')<p class="workspace-caption">Administration</p>@endif
        <a href="{{ route($navigationRoutes[$key]) }}" @if($section === $key) aria-current="page" @endif>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{{ $icons[$key] }}"/></svg>
            <span>{{ $label }}</span>
        </a>
    @endforeach
</nav>
<div class="workspace-sidebar-foot">
    <div class="workspace-person">
        <span class="workspace-avatar" aria-hidden="true">{{ mb_substr(auth()->user()->name, 0, 1) }}</span>
        <span><strong>{{ auth()->user()->name }}</strong><small>{{ $areaLabel }}</small></span>
    </div>
    @unless($finesArea)<a href="/notifications">App & notifications</a>@endunless
    <a href="/">College website <span aria-hidden="true">↗</span></a>
    <form method="post" action="{{ url('/logout') }}">@csrf<button type="submit">Sign out</button></form>
</div>
