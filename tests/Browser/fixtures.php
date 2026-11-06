<?php

use App\Domain\Academics\Student;
use App\Models\User;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Hash;
use Statamic\Facades\GlobalSet;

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
foreach (['CCS_GLOBALS_PATH' => storage_path('framework/testing/browser-globals'), 'CCS_MEDIA_ROOT' => storage_path('app/public/browser-test-editorial')] as $key => $safePath) {
    if (str_replace('\\', '/', (string) getenv($key)) !== str_replace('\\', '/', $safePath)) {
        throw new RuntimeException('Unsafe website fixture path.');
    }
    if (is_dir($safePath)) {
        File::deleteDirectory($safePath);
    }
}
File::copyDirectory(base_path('content/globals'), getenv('CCS_GLOBALS_PATH'));
foreach (glob(base_path('content/collections/*.yaml')) as $file) {
    copy($file, $cmsPath.'/'.basename($file));
}
Artisan::call('migrate:fresh', ['--force' => true]);
Artisan::call('ccs:initialize-website');
if ($its = GlobalSet::findByHandle('its')) {
    $its->in('default')->data(json_decode(file_get_contents(resource_path('its-officers.json')), true, flags: JSON_THROW_ON_ERROR))->saveQuietly();
}
foreach (['admin', 'student', 'super_admin', 'society_treasurer', 'homeroom_treasurer'] as $role) {
    $user = new User;
    $user->forceFill(['name' => 'Synthetic '.ucfirst($role), 'email' => ($role === 'society_treasurer' ? 'fines' : $role).'@example.test', 'role' => $role, 'active' => true, 'fines_year_level' => $role === 'homeroom_treasurer' ? 2 : null, 'fines_section' => $role === 'homeroom_treasurer' ? 'SYN-2A' : null, 'password' => Hash::make(getenv('BROWSER_TEST_PASSWORD'))])->save();
    if ($role === 'student') {
        Student::create(['user_id' => $user->id, 'student_number' => 'SYNTHETIC-BROWSER-ONLY', 'program' => 'Synthetic Computing Program', 'year_level' => 2, 'section' => 'SYN-2A']);
    }
}
echo "Isolated browser fixtures ready.\n";

File::put(storage_path('framework/testing/browser-mail.log'), '');

$fixtureImage = UploadedFile::fake()->image('browser-image.png', 40, 50);
copy($fixtureImage->getRealPath(), storage_path('framework/testing/browser-image.png'));
