<?php

use App\Domain\Academics\Student;
use App\Models\User;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Hash;

require __DIR__.'/../../vendor/autoload.php';
$app = require __DIR__.'/../../bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();
if (! $app->environment('testing') || config('database.default') !== 'sqlite' || realpath(config('database.connections.sqlite.database')) !== realpath(storage_path('framework/testing/browser-testing.sqlite')) || ! getenv('BROWSER_TEST_PASSWORD')) {
    throw new RuntimeException('Browser fixtures require the isolated browser database and ephemeral password.');
}
Artisan::call('migrate:fresh', ['--force' => true]);
foreach (['admin', 'student'] as $role) {
    $user = new User;
    $user->forceFill(['name' => 'Synthetic '.ucfirst($role), 'email' => $role.'@example.test', 'role' => $role, 'active' => true, 'password' => Hash::make(getenv('BROWSER_TEST_PASSWORD'))])->save();
    if ($role === 'student') {
        Student::create(['user_id' => $user->id, 'student_number' => 'SYNTHETIC-BROWSER-ONLY']);
    }
}
echo "Isolated browser fixtures ready.\n";
