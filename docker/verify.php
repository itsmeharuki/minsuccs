<?php

// Run only against a fresh Docker installation; performs no application writes.
use App\Models\User;
use App\Support\DatabaseReadiness;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Statamic\Facades\User as CmsUser;

require dirname(__DIR__).'/vendor/autoload.php';
$app = require dirname(__DIR__).'/bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();
if (config('database.default') !== 'sqlite' || config('database.connections.sqlite.database') !== '/var/www/html/database/runtime/database.sqlite') {
    throw new RuntimeException('This verification requires the Docker SQLite database.');
}
app(DatabaseReadiness::class)->assertReady();
$credentials = json_decode(file_get_contents(storage_path('app/private/docker/staff-credentials.json')), true, flags: JSON_THROW_ON_ERROR);
if (User::count() !== 3 || CmsUser::all()->count() !== 1) {
    throw new RuntimeException('Expected exactly three initial staff accounts and one CMS identity.');
}
foreach ($credentials as $role => $data) {
    $user = User::where('role', $role)->where('email', $data['email'])->sole();
    if (! $user->canSignIn() || ! Hash::check($data['password'], $user->password)) {
        throw new RuntimeException('Initial staff login failed for '.$role);
    }
}
foreach (['students', 'fines', 'grades', 'student_registrations'] as $table) {
    if (DB::table($table)->exists()) {
        throw new RuntimeException('Expected no sample records in '.$table);
    }
}
if ((int) DB::selectOne('PRAGMA foreign_keys')->foreign_keys !== 1 || strtolower(DB::selectOne('PRAGMA journal_mode')->journal_mode) !== 'wal') {
    throw new RuntimeException('SQLite foreign keys or WAL are not enabled.');
}
echo "Fresh Docker schema verified: three staff accounts, one CMS identity, no student/grade/fine samples, SQLite WAL and foreign keys enabled.\n";
