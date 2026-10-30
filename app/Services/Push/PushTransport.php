<?php

namespace App\Services\Push;

use GuzzleHttp\Client;
use Minishlink\WebPush\Subscription;
use Minishlink\WebPush\WebPush;

class PushTransport
{
    public function configured(): bool
    {
        return (bool) (config('webpush.subject') && config('webpush.public_key') && config('webpush.private_key'));
    }

    /** Returns sent, expired or retry. Never log endpoints or encryption keys. */
    public function send(array $subscription, array $payload): string
    {
        $push = new WebPush(['VAPID' => [
            'subject' => config('webpush.subject'),
            'publicKey' => config('webpush.public_key'),
            'privateKey' => config('webpush.private_key'),
        ]], ['TTL' => 3600], $this->client());
        $report = $push->sendOneNotification(Subscription::create($subscription), json_encode($payload, JSON_THROW_ON_ERROR));

        return $report->isSuccess() ? 'sent' : ($report->isSubscriptionExpired() ? 'expired' : 'retry');
    }

    protected function client(): Client
    {
        return new Client(['timeout' => 10, 'connect_timeout' => 5, 'allow_redirects' => false]);
    }
}
