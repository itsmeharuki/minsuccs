<?php

use App\Domain\Academics\Student;
use App\Models\User;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Hash;

require __DIR__.'/../../vendor/autoload.php';
$app = require __DIR__.'/../../bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();
if (! $app->environment('testing') || config('database.default') !== 'sqlite' || realpath(config('database.connections.sqlite.database')) !== realpath(storage_path('framework/testing/browser-testing.sqlite')) || ! getenv('BROWSER_TEST_PASSWORD')) {
    throw new RuntimeException('Browser fixtures require the isolated browser database and ephemeral password.');
}
$cmsPath = config('ccs_content.collections_path');
$expected = storage_path('framework/testing/browser-cms');
if (str_replace('\\', '/', $cmsPath) !== str_replace('\\', '/', $expected)) {
    throw new RuntimeException('Content fixtures require the isolated browser content path.');
}
if (is_dir($cmsPath)) {
    $root = realpath(storage_path('framework/testing'));
    if (! str_starts_with(realpath($cmsPath), $root.DIRECTORY_SEPARATOR)) {
        throw new RuntimeException('Unsafe content fixture path.');
    }
    File::deleteDirectory($cmsPath);
}
mkdir($cmsPath, 0777, true);
foreach (glob(base_path('content/collections/*.yaml')) as $file) {
    copy($file, $cmsPath.'/'.basename($file));
}
Artisan::call('migrate:fresh', ['--force' => true]);
foreach (['admin', 'student'] as $role) {
    $user = new User;
    $user->forceFill(['name' => 'Synthetic '.ucfirst($role), 'email' => $role.'@example.test', 'role' => $role === 'admin' ? 'super_admin' : $role, 'active' => true, 'password' => Hash::make(getenv('BROWSER_TEST_PASSWORD'))])->save();
    if ($role === 'student') {
        Student::create(['user_id' => $user->id, 'student_number' => 'SYNTHETIC-BROWSER-ONLY']);
    }
}
echo "Isolated browser fixtures ready.\n";

$reviewer = new User;
$reviewer->forceFill(['name' => 'Synthetic Reviewer', 'email' => 'reviewer@example.test', 'role' => 'admin', 'active' => true, 'password' => Hash::make(getenv('BROWSER_TEST_PASSWORD'))])->save();
File::put(storage_path('framework/testing/browser-mail.log'), '');
