<?php

namespace Tests\Feature;

use App\Services\Push\PushTransport;
use GuzzleHttp\Client;
use GuzzleHttp\Handler\MockHandler;
use GuzzleHttp\HandlerStack;
use GuzzleHttp\Middleware;
use GuzzleHttp\Psr7\Response;
use Minishlink\WebPush\VAPID;
use Tests\TestCase;

class PushTransportTest extends TestCase
{
    public function test_real_webpush_sdk_encrypts_and_signs_requests_and_handles_expiry(): void
    {
        $keys = VAPID::createVapidKeys();
        config(['webpush.subject' => 'mailto:test@example.test', 'webpush.public_key' => $keys['publicKey'], 'webpush.private_key' => $keys['privateKey']]);
        $history = [];
        $stack = HandlerStack::create(new MockHandler([new Response(201), new Response(410)]));
        $stack->push(Middleware::history($history));
        $client = new Client(['handler' => $stack, 'allow_redirects' => false]);
        $transport = new class($client) extends PushTransport
        {
            public function __construct(private Client $http) {}

            protected function client(): Client
            {
                return $this->http;
            }
        };
        $recipient = VAPID::createVapidKeys();
        $subscription = ['endpoint' => 'https://fcm.googleapis.com/fcm/send/synthetic', 'keys' => ['p256dh' => $recipient['publicKey'], 'auth' => rtrim(strtr(base64_encode(random_bytes(16)), '+/', '-_'), '=')], 'contentEncoding' => 'aes128gcm'];
        $payload = ['title' => 'Important MinSU CCS update', 'body' => 'Sign in to your portal to view college information.', 'url' => '/student/announcements'];
        $this->assertSame('sent', $transport->send($subscription, $payload));
        $this->assertSame('expired', $transport->send($subscription, $payload));
        $request = $history[0]['request'];
        $this->assertStringStartsWith('vapid ', $request->getHeaderLine('Authorization'));
        $this->assertSame('aes128gcm', $request->getHeaderLine('Content-Encoding'));
        $this->assertStringNotContainsString($payload['body'], (string) $request->getBody());
        $this->assertGreaterThan(100, strlen((string) $request->getBody()));
    }
}
