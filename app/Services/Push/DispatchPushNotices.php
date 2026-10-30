<?php

namespace App\Services\Push;

use App\Models\PushNotice;
use App\Models\PushSubscription;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class DispatchPushNotices
{
    public function handle(PushTransport $transport): int
    {
        if (! $transport->configured()) {
            return 0;
        }
        DB::table('push_deliveries')->where('status', 'processing')->where('available_at', '<=', now())->where('attempts', '>=', 3)->update(['status' => 'failed', 'updated_at' => now()]);
        // Snapshot recipients once. Subscribers added later do not receive old reminders.
        PushNotice::whereNull('expanded_at')->whereNull('cancelled_at')->where('scheduled_at', '<=', now())->each(function ($notice) {
            DB::transaction(function () use ($notice) {
                $notice = PushNotice::lockForUpdate()->find($notice->id);
                if ($notice->expanded_at || $notice->cancelled_at) {
                    return;
                }
                PushSubscription::whereIn('user_id', User::where('role', 'student')->where('active', true)->where('approval_status', 'approved')->select('id'))->chunkById(200, function ($subscriptions) use ($notice) {
                    foreach ($subscriptions as $subscription) {
                        DB::table('push_deliveries')->insertOrIgnore([
                            'push_notice_id' => $notice->id, 'push_subscription_id' => $subscription->id,
                            'status' => 'pending', 'attempts' => 0, 'available_at' => now(), 'created_at' => now(), 'updated_at' => now(),
                        ]);
                    }
                });
                $notice->update(['expanded_at' => now()]);
            });
        });
        $sent = 0;
        DB::table('push_deliveries')->whereIn('status', ['pending', 'processing'])->where('available_at', '<=', now())->where('attempts', '<', 3)->orderBy('id')->limit(100)->get()->each(function ($delivery) use ($transport, &$sent) {
            $claimed = DB::table('push_deliveries')->where('id', $delivery->id)->whereIn('status', ['pending', 'processing'])->where('available_at', '<=', now())->update(['status' => 'processing', 'attempts' => DB::raw('attempts + 1'), 'available_at' => now()->addMinutes(10), 'updated_at' => now()]);
            if (! $claimed) {
                return;
            }
            $notice = PushNotice::find($delivery->push_notice_id);
            $subscription = PushSubscription::find($delivery->push_subscription_id);
            $user = $subscription ? User::find($subscription->user_id) : null;
            if (! $notice || $notice->cancelled_at || ! $user?->canSignIn() || $user->role !== 'student') {
                DB::table('push_deliveries')->where('id', $delivery->id)->update(['status' => 'skipped']);

                return;
            }
            try {
                $result = $transport->send($subscription->subscription, [
                    'title' => $notice->kind === 'reminder' ? 'MinSU CCS reminder' : 'Important MinSU CCS update',
                    'body' => 'Sign in to your portal to view college information.',
                    'url' => $notice->destination,
                    'tag' => 'ccs-notice-'.$notice->id,
                ]);
            } catch (\Throwable) {
                $result = 'retry';
            }
            if ($result === 'expired') {
                $subscription->delete();

                return;
            }
            $status = $result === 'sent' ? 'sent' : ($delivery->attempts >= 2 ? 'failed' : 'pending');
            DB::table('push_deliveries')->where('id', $delivery->id)->update(['status' => $status, 'available_at' => now()->addMinutes(5), 'updated_at' => now()]);
            $sent += $result === 'sent' ? 1 : 0;
        });

        return $sent;
    }
}
