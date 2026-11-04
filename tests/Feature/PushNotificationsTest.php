<?php

namespace Tests\Feature;

use App\Models\PushNotice;
use App\Models\PushSubscription;
use App\Models\User;
use App\Services\Push\DispatchPushNotices;
use App\Services\Push\PushTransport;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Mockery;
use Tests\TestCase;

class PushNotificationsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        config(['webpush.subject' => 'mailto:test@example.test', 'webpush.public_key' => 'synthetic-public-key', 'webpush.private_key' => 'synthetic-private-key']);
    }

    private function account(string $role = 'student', array $extra = []): User
    {
        return User::factory()->create($extra + ['role' => $role, 'active' => true, 'approval_status' => 'approved']);
    }

    private function subscription(User $user, string $token = 'synthetic'): PushSubscription
    {
        $data = $this->payload($token);

        return PushSubscription::create(['user_id' => $user->id, 'endpoint_hash' => hash('sha256', $data['endpoint']), 'subscription' => $data]);
    }

    private function payload(string $token = 'synthetic'): array
    {
        return ['endpoint' => 'https://fcm.googleapis.com/fcm/send/'.$token, 'keys' => ['p256dh' => str_repeat('A', 87), 'auth' => str_repeat('B', 22)]];
    }

    public function test_subscription_is_private_idempotent_and_cannot_be_taken_over(): void
    {
        $user = $this->account();
        $this->actingAs($user)->postJson('/notifications/subscription', $this->payload())->assertOk();
        $this->postJson('/notifications/subscription', $this->payload())->assertOk();
        $this->assertDatabaseCount('push_subscriptions', 1);
        $raw = DB::table('push_subscriptions')->first()->subscription;
        $this->assertStringNotContainsString('fcm.googleapis.com', $raw);
        $subscription = PushSubscription::first();
        $this->assertSame($this->payload()['endpoint'], $subscription->subscription['endpoint']);
        $this->assertArrayNotHasKey('subscription', $subscription->toArray());
        $this->actingAs($this->account())->postJson('/notifications/subscription', $this->payload())->assertConflict();
        $this->deleteJson('/notifications/subscription', ['endpoint' => $this->payload()['endpoint']])->assertNoContent();
        $this->assertDatabaseCount('push_subscriptions', 1);
        $this->actingAs($user)->deleteJson('/notifications/subscription', ['endpoint' => $this->payload()['endpoint']])->assertNoContent();
        $this->assertDatabaseCount('push_subscriptions', 0);
    }

    public function test_ssrf_and_bad_keys_are_rejected(): void
    {
        $this->actingAs($this->account());
        foreach (['http://127.0.0.1/push', 'https://fcm.googleapis.com.evil.test/push', 'https://fcm.googleapis.com@127.0.0.1/push', 'https://fcm.googleapis.com:8443/push', 'https://localhost/push', 'https://fcm.googleapis.com/push#fragment'] as $endpoint) {
            $this->postJson('/notifications/subscription', ['endpoint' => $endpoint] + $this->payload())->assertUnprocessable();
        }
        $this->postJson('/notifications/subscription', ['keys' => ['p256dh' => 'bad', 'auth' => 'bad']] + $this->payload())->assertUnprocessable();
        $this->assertDatabaseCount('push_subscriptions', 0);
    }

    public function test_authorization_and_configuration_are_enforced(): void
    {
        $this->get('/notifications')->assertRedirect('/login');
        foreach ([$this->account('student', ['active' => false]), $this->account('student', ['approval_status' => 'pending'])] as $user) {
            $this->actingAs($user)->get('/notifications')->assertForbidden();
            $this->postJson('/notifications/subscription', $this->payload())->assertForbidden();
        }
        foreach (['student', 'society_treasurer'] as $role) {
            $this->actingAs($this->account($role))->postJson('/notifications', [])->assertForbidden();
            $this->post('/notifications/1/cancel')->assertForbidden();
        }
        $this->actingAs($this->account())->get('/notifications')->assertOk()->assertHeader('Cache-Control', 'no-store, private')->assertDontSee('Notify students');
        $this->get('/notifications', ['X-Inertia' => 'true'])->assertStatus(409)->assertHeader('X-Inertia-Location', url('/notifications'));
        config(['webpush.private_key' => null]);
        $this->postJson('/notifications/subscription', $this->payload())->assertStatus(503);
    }

    public function test_admins_can_schedule_and_cancel_without_creating_cms_content(): void
    {
        foreach (['admin', 'super_admin'] as $role) {
            $this->actingAs($this->account($role))->get('/notifications')->assertOk()->assertSee('Notify students');
            $scheduled = now()->addDay()->setTimezone('Asia/Manila')->startOfMinute();
            $this->post('/notifications', ['kind' => 'reminder', 'destination' => '/student/events', 'scheduled_at' => $scheduled->toIso8601String(), 'confirmation' => 1])->assertRedirect('/notifications');
            $notice = PushNotice::latest('id')->first();
            $this->assertSame($scheduled->timestamp, $notice->scheduled_at->timestamp);
            $this->assertDatabaseHas('audit_logs', ['actor_id' => auth()->id(), 'action' => 'push.scheduled', 'subject_id' => $notice->id]);
            $this->post('/notifications/'.$notice->id.'/cancel')->assertRedirect('/notifications');
            $this->assertNotNull($notice->fresh()->cancelled_at);
        }
    }

    public function test_schedule_rejects_external_urls_past_dates_and_missing_confirmation(): void
    {
        $this->actingAs($this->account('super_admin'));
        $valid = ['kind' => 'reminder', 'destination' => '/student/events', 'confirmation' => 1];
        $this->postJson('/notifications', ['destination' => 'https://evil.test'] + $valid)->assertUnprocessable();
        $this->postJson('/notifications', ['scheduled_at' => now()->subDay()->toIso8601String()] + $valid)->assertUnprocessable();
        $this->postJson('/notifications', ['confirmation' => 0] + $valid)->assertUnprocessable();
        $this->assertDatabaseCount('push_notices', 0);
    }

    public function test_due_delivery_only_targets_eligible_students_and_does_not_repeat_successes(): void
    {
        $student = $this->account();
        $this->subscription($student);
        $this->subscription($this->account('society_treasurer'), 'fines');
        $this->subscription($this->account('student', ['active' => false]), 'inactive');
        $this->subscription($this->account('student', ['approval_status' => 'pending']), 'pending');
        PushNotice::create(['kind' => 'update', 'destination' => '/student/announcements', 'scheduled_at' => now()]);
        PushNotice::create(['kind' => 'reminder', 'destination' => '/student/events', 'scheduled_at' => now()->addDay()]);
        $transport = Mockery::mock(PushTransport::class);
        $transport->shouldReceive('configured')->andReturn(true);
        $transport->shouldReceive('send')->once()->withArgs(fn ($subscription, $payload) => $payload['body'] === 'Sign in to your portal to view college information.' && $payload['url'] === '/student/announcements')->andReturn('sent');
        $dispatch = app(DispatchPushNotices::class);
        $this->assertSame(1, $dispatch->handle($transport));
        $this->assertSame(0, $dispatch->handle($transport));
        $this->assertDatabaseCount('push_deliveries', 1);
        $this->assertDatabaseHas('push_deliveries', ['status' => 'sent']);
    }

    public function test_delivery_retries_and_prunes_expired_subscriptions(): void
    {
        $this->subscription($this->account());
        PushNotice::create(['kind' => 'update', 'destination' => '/student/dashboard', 'scheduled_at' => now()]);
        $transport = Mockery::mock(PushTransport::class);
        $transport->shouldReceive('configured')->andReturn(true);
        $transport->shouldReceive('send')->twice()->andReturn('retry', 'expired');
        $dispatch = app(DispatchPushNotices::class);
        $dispatch->handle($transport);
        $this->assertDatabaseHas('push_deliveries', ['status' => 'pending', 'attempts' => 1]);
        $dispatch->handle($transport);
        $this->travel(6)->minutes();
        $dispatch->handle($transport);
        $this->assertDatabaseCount('push_subscriptions', 0);
        $this->assertDatabaseCount('push_deliveries', 0);
    }

    public function test_worker_has_root_scope_and_only_generic_offline_assets_are_precached(): void
    {
        $this->get('/pwa/sw.js')->assertOk()->assertHeader('Service-Worker-Allowed', '/')->assertHeader('Content-Type', 'application/javascript');
        $manifest = json_decode(file_get_contents(public_path('assets/pwa/manifest.webmanifest')), true, flags: JSON_THROW_ON_ERROR);
        $this->assertSame('standalone', $manifest['display']);
        foreach ($manifest['icons'] as $icon) {
            $this->assertFileExists(public_path(ltrim($icon['src'], '/')));
        }
    }
}
