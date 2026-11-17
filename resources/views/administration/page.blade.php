@php
    $finesArea = ($area ?? 'super_admin') === 'fines';
    $enhancedFines = $finesArea || $section === 'fines';
    $areaLabel = $finesArea ? auth()->user()->finesRoleLabel() : 'Super admin';
    $sections = $finesArea ? ['fines' => 'Fine records', 'history' => 'Movement history', 'settings' => 'Account settings'] : ['dashboard' => 'Overview', 'students' => 'Student directory', 'approvals' => 'Student approvals', 'fines' => 'Student fines', 'audit-log' => 'Audit log', 'accounts' => 'Staff accounts', 'settings' => 'Account settings'];
    $navigationRoutes = $finesArea ? ['fines' => 'fines.index', 'history' => 'fines.history', 'settings' => 'fines.settings'] : array_combine(array_keys($sections), array_map(fn ($key) => 'super-admin.'.$key, array_keys($sections)));
    $homeRoute = $finesArea ? 'fines.index' : 'super-admin.dashboard';
    $views = ['students' => 'students', 'approvals' => 'approvals', 'fines' => 'fines', 'audit-log' => 'audits', 'accounts' => 'administrators', 'settings' => 'account'];
@endphp
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex,nofollow">
    <title>{{ $sections[$section] }} | MinSU CCS</title>
    @include('partials.pwa-head')
    <link rel="stylesheet" href="{{ asset('assets/css/page-experience.css') }}?v={{ filemtime(public_path('assets/css/page-experience.css')) }}">
    <script src="{{ asset('assets/js/page-experience.js') }}?v={{ filemtime(public_path('assets/js/page-experience.js')) }}" defer></script>
    <link rel="icon" href="{{ asset('assets/images/ccslogo.png') }}">
    @include('administration._styles')
    <link rel="stylesheet" href="{{ asset('assets/css/super-admin.css') }}?v={{ filemtime(public_path('assets/css/super-admin.css')) }}">
    @if($enhancedFines)
        <link rel="stylesheet" href="{{ asset('assets/css/fines-portal.css') }}?v={{ filemtime(public_path('assets/css/fines-portal.css')) }}">
        <script src="{{ asset('assets/js/fines-portal.js') }}?v={{ filemtime(public_path('assets/js/fines-portal.js')) }}" defer></script>
    @endif
    <link rel="stylesheet" href="{{ asset('assets/css/workspace.css') }}?v={{ filemtime(public_path('assets/css/workspace.css')) }}">
    @if($finesArea)<link rel="stylesheet" href="{{ asset('assets/css/treasurer-workspace.css') }}?v={{ filemtime(public_path('assets/css/treasurer-workspace.css')) }}">@endif
    <script src="{{ asset('assets/js/workspace.js') }}?v={{ filemtime(public_path('assets/js/workspace.js')) }}" defer></script>
</head>
<body @class(['workspace-shell', 'fines-area' => $enhancedFines, 'treasurer-area' => $finesArea])>
    @include('partials.page-skeleton')
    <a class="skip-link" href="#main">Skip to content</a>
    <aside class="workspace-sidebar workspace-desktop-sidebar">
        @include('administration.sidebar')
    </aside>
    <dialog id="staff-navigation" class="workspace-mobile-dialog" data-workspace-drawer aria-label="{{ $areaLabel }} menu">
        <button type="button" class="workspace-drawer-close" data-workspace-close aria-label="Close navigation">×</button>
        <div class="workspace-sidebar">@include('administration.sidebar')</div>
    </dialog>
    <div class="administration-workspace workspace-body">
        <header class="workspace-topbar">
            <div class="workspace-topbar-start">
                <button type="button" class="workspace-menu-button" data-workspace-menu aria-label="Open workspace navigation" aria-expanded="false" aria-controls="staff-navigation"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16 M4 12h16 M4 18h16"/></svg></button>
                <div class="workspace-breadcrumb"><small>{{ $areaLabel }} workspace</small><strong>{{ $sections[$section] }}</strong></div>
            </div>
            <a class="workspace-topbar-person" href="{{ route($navigationRoutes['settings']) }}" aria-label="Your account settings"><span><strong>{{ auth()->user()->name }}</strong><small>{{ $areaLabel }}</small></span><span class="workspace-avatar" aria-hidden="true">{{ mb_substr(auth()->user()->name, 0, 1) }}</span></a>
        </header>
        <main id="main" @class(['workspace-content', 'workspace-content-compact' => $section === 'settings'])>
            @if($section === 'dashboard')
                <section class="workspace-welcome">
                    <div><p class="workspace-eyebrow">College administration</p><h1>Overview</h1><p>Welcome back, {{ explode(' ', auth()->user()->name)[0] }}. Review registrations, student records and fines.</p></div>
                    <div class="workspace-welcome-mark">Mindoro State University<strong>MinSU CCS</strong>Administration workspace</div>
                </section>
    <form class="ccs-cms-search workspace-dashboard-search" method="get" action="{{ route('super-admin.students') }}" role="search"><input type="search" name="q" aria-label="Search students" placeholder="Find a student by name or student number" maxlength="120"><button type="submit">Search</button></form>
                <div class="workspace-quick-grid">
                    <a class="workspace-quick-card workspace-quick-primary" href="{{ route('super-admin.approvals') }}"><small>Registration review</small><strong>{{ number_format($pending) }}</strong><p>Students awaiting approval</p><span>Review registrations <span aria-hidden="true">→</span></span></a>
                    <a class="workspace-quick-card" href="{{ route('super-admin.students') }}"><small>Student directory</small><strong>{{ number_format($students) }}</strong><p>Student records on file</p><span>View students <span aria-hidden="true">→</span></span></a>
                    <a class="workspace-quick-card" href="{{ route('super-admin.accounts') }}"><small>Staff accounts</small><strong>Manage access</strong><p>CMS administrator: {{ $cmsAdminExists ? '1' : '0' }} / 1 assigned</p><span>View staff accounts <span aria-hidden="true">→</span></span></a>
                </div>
                <section class="ccs-cms">
                    <h2 style="margin-top:0">Student fines</h2><p>A clear view of outstanding balances and recorded collections.</p>
                    <div class="ccs-cms-grid">
                        <div class="ccs-cms-card">Unpaid fines<strong>₱{{ number_format((float) $fines['unpaid_total'], 2) }}</strong></div>
                        <div class="ccs-cms-card">Students with unpaid fines<strong>{{ $fines['unpaid_students'] }}</strong></div>
                        <div class="ccs-cms-card">Collected<strong>₱{{ number_format((float) $fines['paid_total'], 2) }}</strong></div>
                    </div>
                    <div class="administration-actions"><a href="{{ route('super-admin.fines') }}">Open fine records</a><a href="{{ route('super-admin.audit-log') }}">View audit log</a></div>
                </section>
            @elseif($finesArea && $section === 'history')
                @include('administration.fine-activity')
            @elseif($section === 'fines')
                @include('administration.fines-workspace')
            @elseif($finesArea && $section === 'settings')
                @include('administration.fines-account')
            @else
                @include('administration.'.$views[$section])
            @endif
        </main>
        <footer class="workspace-footer"><span>College of Computer Studies · Mindoro State University</span><button type="button" data-pwa-install hidden>Install MinSU CCS</button></footer>
    </div>
</body>
</html>
