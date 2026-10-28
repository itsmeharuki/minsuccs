@php
    $finesArea = ($area ?? 'super_admin') === 'fines';
    $areaLabel = $finesArea ? 'Fines staff' : 'Super admin';
    $sections = $finesArea ? ['fines' => 'Student fines', 'settings' => 'Account settings'] : ['dashboard' => 'Overview', 'students' => 'Student directory', 'approvals' => 'Student approvals', 'fines' => 'Student fines', 'audit-log' => 'Audit log', 'accounts' => 'Staff accounts', 'settings' => 'Account settings'];
    $navigationRoutes = $finesArea ? ['fines' => 'fines.index', 'settings' => 'fines.settings'] : array_combine(array_keys($sections), array_map(fn ($key) => 'super-admin.'.$key, array_keys($sections)));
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
    <link rel="icon" href="{{ asset('assets/images/ccslogo.png') }}">
    @include('administration._styles')
    <link rel="stylesheet" href="{{ asset('assets/css/super-admin.css') }}">
</head>
<body>
    <a class="skip-link" href="#main">Skip to content</a>
    <aside class="administration-sidebar">
        <a class="administration-brand" href="{{ route($homeRoute) }}">
            <img src="{{ asset('assets/images/ccslogo.png') }}" width="64" height="64" alt="CCS department logo">
            <span>College of<br>Computer Studies<small>Mindoro State University</small></span>
        </a>
        <p class="navigation-caption">{{ $areaLabel }}</p>
        <nav aria-label="{{ $areaLabel }} navigation">
            @foreach($sections as $key => $label)
                <a href="{{ route($navigationRoutes[$key]) }}" @if($section === $key) aria-current="page" @endif>{{ $label }}</a>
            @endforeach
        </nav>
        <div class="sidebar-footer">
            <a href="/">College website</a>
            <form method="post" action="{{ url('/logout') }}">@csrf<button type="submit">Sign out</button></form>
        </div>
    </aside>
    <div class="administration-workspace">
        <header class="administration-header"><span>{{ $sections[$section] }}</span><span>{{ auth()->user()->name }}<small>{{ $areaLabel }}</small></span></header>
        <main id="main">
            @if($section === 'dashboard')
                <section class="ccs-cms">
                    <h1>Overview</h1><p>Student records and account administration.</p>
                    <div class="ccs-cms-grid">
                        <div class="ccs-cms-card">Students<strong>{{ $students }}</strong></div>
                        <div class="ccs-cms-card">Awaiting approval<strong>{{ $pending }}</strong></div>
                        <div class="ccs-cms-card">CMS administrator<strong>{{ $cmsAdminExists ? '1' : '0' }} <span class="card-unit">/ 1</span></strong></div>
                    </div>
                    <h2>Student fines</h2>
                    <div class="ccs-cms-grid">
                        <div class="ccs-cms-card">Unpaid fines<strong>₱{{ number_format((float) $fines['unpaid_total'], 2) }}</strong></div>
                        <div class="ccs-cms-card">Students with unpaid fines<strong>{{ $fines['unpaid_students'] }}</strong></div>
                        <div class="ccs-cms-card">Collected<strong>₱{{ number_format((float) $fines['paid_total'], 2) }}</strong></div>
                    </div>
                    <div class="administration-actions"><a href="{{ route('super-admin.approvals') }}">Review student registrations</a><a href="{{ route('super-admin.accounts') }}">View administrator accounts</a></div>
                </section>
            @else
                @include('administration.'.$views[$section])
            @endif
        </main>
        <footer>College of Computer Studies · Mindoro State University</footer>
    </div>
</body>
</html>
