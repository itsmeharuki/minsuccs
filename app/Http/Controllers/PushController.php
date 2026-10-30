<?php

namespace App\Http\Controllers;

use App\Models\PushNotice;
use App\Models\PushSubscription;
use App\Services\Push\PushTransport;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class PushController
{
    public const DESTINATIONS = ['/student/announcements', '/student/events', '/student/dashboard'];

    private function eligible(Request $request): void
    {
        abort_unless($request->user()?->canSignIn(), 403);
    }

    public function index(Request $request, PushTransport $transport)
    {
        $this->eligible($request);
        if ($request->header('X-Inertia')) {
            return Inertia::location(url('/notifications'));
        }
        $notices = $request->user()->isAdministrator() ? PushNotice::latest()->limit(30)->get() : collect();
        $deliveryCounts = $notices->isEmpty() ? collect() : DB::table('push_deliveries')->whereIn('push_notice_id', $notices->pluck('id'))->selectRaw('push_notice_id, status, COUNT(*) AS total')->groupBy('push_notice_id', 'status')->get()->groupBy('push_notice_id');

        return response()->view('notifications', [
            'canSend' => $request->user()->isAdministrator(),
            'isStudent' => $request->user()->role === 'student',
            'configured' => $transport->configured(),
            'notices' => $notices,
            'deliveryCounts' => $deliveryCounts,
            'publicKey' => $transport->configured() ? config('webpush.public_key') : null,
        ])->header('Cache-Control', 'private, no-store')->header('X-Robots-Tag', 'noindex, nofollow');
    }

    public function subscribe(Request $request, PushTransport $transport)
    {
        $this->eligible($request);
        abort_unless($request->user()->role === 'student', 403);
        abort_unless($transport->configured(), 503, 'Push notifications are not configured.');
        $data = $request->validate([
            'endpoint' => ['required', 'string', 'max:2048', function ($attribute, $value, $fail) {
                $parts = parse_url($value);
                $host = strtolower($parts['host'] ?? '');
                $allowed = in_array($host, ['fcm.googleapis.com', 'updates.push.services.mozilla.com', 'push.services.mozilla.com', 'web.push.apple.com'], true)
                    || (str_ends_with($host, '.notify.windows.com') && preg_match('/^[a-z0-9.-]+$/', $host));
                if (! $allowed || ($parts['scheme'] ?? '') !== 'https' || isset($parts['user']) || isset($parts['pass']) || isset($parts['fragment']) || (isset($parts['port']) && $parts['port'] !== 443)) {
                    $fail('This push provider is not supported.');
                }
            }],
            'keys' => ['required', 'array:p256dh,auth'],
            'keys.p256dh' => ['required', 'string', 'regex:/^[A-Za-z0-9_-]{87}=?$/'],
            'keys.auth' => ['required', 'string', 'regex:/^[A-Za-z0-9_-]{22}={0,2}$/'],
        ]);
        $hash = hash('sha256', $data['endpoint']);
        // A shared browser must explicitly disable before another account enables it.
        // Never silently transfer an existing device subscription to another identity.
        DB::transaction(function () use ($request, $data, $hash) {
            $request->user()->newQuery()->whereKey($request->user()->id)->lockForUpdate()->first();
            $existing = PushSubscription::where('endpoint_hash', $hash)->lockForUpdate()->first();
            abort_if($existing && $existing->user_id !== $request->user()->id, 409, 'Disable notifications in the previous account or reset this browser permission first.');
            abort_if(! $existing && PushSubscription::where('user_id', $request->user()->id)->count() >= 10, 422, 'Device limit reached.');
            if ($existing) {
                $existing->update(['subscription' => [...$data, 'contentEncoding' => 'aes128gcm']]);
            } else {
                // A racing insert must fail the unique constraint, never update another owner.
                PushSubscription::create(['endpoint_hash' => $hash, 'user_id' => $request->user()->id, 'subscription' => [...$data, 'contentEncoding' => 'aes128gcm']]);
            }
        });

        return response()->json(['enabled' => true])->header('Cache-Control', 'no-store');
    }

    public function unsubscribe(Request $request)
    {
        $this->eligible($request);
        $data = $request->validate(['endpoint' => ['required', 'string', 'max:2048']]);
        PushSubscription::where('user_id', $request->user()->id)->where('endpoint_hash', hash('sha256', $data['endpoint']))->delete();

        return response()->noContent();
    }

    public function store(Request $request, PushTransport $transport)
    {
        $this->eligible($request);
        abort_unless($request->user()->isAdministrator(), 403);
        abort_unless($transport->configured(), 503);
        $data = $request->validate([
            'kind' => ['required', Rule::in(['update', 'reminder'])],
            'destination' => ['required', Rule::in(self::DESTINATIONS)],
            'scheduled_at' => ['nullable', 'date', 'after:now', 'before:'.now()->addYear()->toIso8601String()],
            'confirmation' => ['accepted'],
        ]);
        DB::transaction(function () use ($request, $data) {
            $notice = PushNotice::create(['created_by' => $request->user()->id, 'kind' => $data['kind'], 'destination' => $data['destination'], 'scheduled_at' => isset($data['scheduled_at']) ? CarbonImmutable::parse($data['scheduled_at'])->setTimezone(config('app.timezone')) : now()]);
            $this->audit($request, 'push.scheduled', $notice->id);
        });

        return redirect('/notifications')->with('success', 'Alert queued. The next scheduler run will deliver it.');
    }

    public function cancel(Request $request, int $id)
    {
        $this->eligible($request);
        abort_unless($request->user()->isAdministrator(), 403);
        DB::transaction(function () use ($request, $id) {
            $notice = PushNotice::lockForUpdate()->findOrFail($id);
            $notice->update(['cancelled_at' => now()]);
            $this->audit($request, 'push.cancelled', $notice->id);
        });

        return redirect('/notifications')->with('success', 'Remaining deliveries cancelled. Alerts already delivered cannot be recalled.');
    }

    private function audit(Request $request, string $action, int $id): void
    {
        DB::table('audit_logs')->insert(['actor_id' => $request->user()->id, 'action' => $action, 'subject_type' => 'push_notice', 'subject_id' => $id, 'metadata' => '{}', 'created_at' => now()]);
    }
}
