<?php

use App\Models\StudentRegistration;
use App\Services\Push\DispatchPushNotices;
use App\Services\Push\PushTransport;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Schedule;
use Minishlink\WebPush\VAPID;

Schedule::command('model:prune', ['--model' => StudentRegistration::class])->hourly();
Schedule::command('ccs:push-dispatch')->everyMinute()->withoutOverlapping(10);

Artisan::command('ccs:push-dispatch', function () {
    if (! app(PushTransport::class)->configured()) {
        $this->error('Set VAPID_SUBJECT, VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY first.');

        return 1;
    }
    $sent = app(DispatchPushNotices::class)->handle(app(PushTransport::class));
    $this->info('Delivered '.$sent.' alerts.');
})->purpose('Deliver due opt-in student push alerts (up to 100 deliveries per run)');

Artisan::command('ccs:push-keys', function () {
    $path = storage_path('app/private/webpush.env');
    if (is_file($path)) {
        $this->error('Key file already exists; preserve it so existing subscriptions keep working.');

        return 1;
    }
    $keys = VAPID::createVapidKeys();
    File::ensureDirectoryExists(dirname($path));
    file_put_contents($path, 'VAPID_PUBLIC_KEY='.$keys['publicKey'].PHP_EOL.'VAPID_PRIVATE_KEY='.$keys['privateKey'].PHP_EOL);
    chmod($path, 0600);
    $this->info('Keys saved privately to storage/app/private/webpush.env. Add them to the server environment with VAPID_SUBJECT; do not commit or rotate them casually.');
})->purpose('Generate a persistent private VAPID key pair without printing secrets');

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');
