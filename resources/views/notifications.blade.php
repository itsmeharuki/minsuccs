<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
    <meta name="robots" content="noindex,nofollow"><title>App & notifications | MinSU CCS</title>
    @include('partials.pwa-head')
    <link rel="stylesheet" href="/assets/css/notifications.css">
</head>
<body class="ccs-notifications">
<main>
    <a class="back" href="{{ auth()->user()->homePath() }}">&larr; Back to my workspace</a>
    <header><img src="/assets/pwa/icon-192.png" alt=""><div><p class="eyebrow">MinSU CCS</p><h1>App & notifications</h1><p>Keep college updates close at hand.</p></div></header>
    @if(session('success'))<p class="status" role="status">{{ session('success') }}</p>@endif
    @if($errors->any())<div class="status" role="alert"><ul>@foreach($errors->all() as $error)<li>{{ $error }}</li>@endforeach</ul></div>@endif
    <section><h2>Install MinSU CCS</h2><p>Open the college website and your portal from your Home Screen or desktop.</p><button type="button" data-pwa-install hidden>Install app</button><p class="hint">If no install button appears, use your browser menu to install. On iPhone or iPad, choose Share &rarr; Add to Home Screen. An internet connection is required for current information and private records.</p></section>
    @if($isStudent)
    <section data-push-panel data-public-key="{{ $publicKey }}"><h2>Important updates & reminders</h2><p>Receive college alerts on this device, even when the app is closed. Alerts use general text; sign in to view information. On shared devices, disable notifications before switching accounts.</p><p data-push-status role="status" aria-live="polite">Checking notification availability…</p><div class="actions"><button type="button" data-push-enable disabled>Enable notifications</button><button type="button" class="secondary" data-push-disable disabled>Disable on this browser</button></div></section>
    @endif
    @if($canSend)
    <section><h2>Notify students</h2><p>Send a general alert to active, approved students who enabled notifications. Publish college information in the CMS first; alerts link students to their portal.</p>
        @unless($configured)<p class="status">Push delivery needs server setup. Configure VAPID keys and the scheduler to enable sending.</p>@endunless
        <form method="post" action="/notifications">@csrf
            <label>Alert type<select name="kind"><option value="update" @selected(old('kind') === 'update')>Important college update</option><option value="reminder" @selected(old('kind') === 'reminder')>College reminder</option></select></label>
            <label>Open portal page<select name="destination">@foreach(['announcements' => 'Announcements', 'events' => 'Events', 'dashboard' => 'Overview'] as $key => $label)<option value="/student/{{ $key }}" @selected(old('destination') === '/student/'.$key)>{{ $label }}</option>@endforeach</select></label>
            <label>Schedule for later (optional, your device’s time zone)<input type="datetime-local" data-push-schedule></label><input type="hidden" name="scheduled_at" data-push-schedule-utc>
            <div class="preview"><strong>Notification preview</strong><p>Important MinSU CCS update / MinSU CCS reminder</p><p>Sign in to your portal to view college information.</p></div>
            <label class="check"><input type="checkbox" name="confirmation" value="1" required> I confirm this alert is important and the destination information is ready for students.</label>
            <button @disabled(!$configured)>Queue alert</button><p class="hint">Leave the time empty for the next scheduler run. Device delivery depends on browser permission, network and operating system settings.</p>
        </form>
    </section>
    <section><h2>Recent alerts</h2>@forelse($notices as $notice)
        <article><strong>{{ $notice->kind === 'reminder' ? 'College reminder' : 'Important college update' }}</strong><p>{{ $notice->destination }} &middot; {{ $notice->scheduled_at->utc()->format('M j, Y H:i') }} UTC</p><p>{{ $notice->cancelled_at ? 'Cancelled' : ($notice->expanded_at ? 'Processed for delivery' : 'Queued') }}</p>
        @if($notice->expanded_at)<p class="hint">@foreach(($deliveryCounts->get($notice->id) ?? collect()) as $count){{ ucfirst($count->status) }}: {{ $count->total }}{{ $loop->last ? '' : ' · ' }}@endforeach<br>Sent means accepted by the push service; device display is not confirmed.</p>@endif
        @unless($notice->cancelled_at)<form action="/notifications/{{ $notice->id }}/cancel" method="post">@csrf<button class="secondary">Cancel remaining deliveries</button></form>@endunless</article>
        @empty<p>No alerts queued yet.</p>@endforelse
    </section>
    @endif
</main>
</body></html>
