<?php

use App\Models\User;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\Hash;

require dirname(__DIR__).'/vendor/autoload.php';
$app = require dirname(__DIR__).'/bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();
if (config('database.default') !== 'sqlite' || config('database.connections.sqlite.database') !== '/var/www/html/database/runtime/database.sqlite') {
    fwrite(STDERR, "This command requires the Docker SQLite database.\n");
    exit(1);
}

$path = dirname(__DIR__).'/storage/app/private/docker/staff-credentials.json';
if (! is_readable($path)) {
    fwrite(STDERR, "Bootstrap credentials unavailable. Run as www-data after successful initialization.\n");
    exit(1);
}
echo "Local Docker credentials checked against the current database:\n";
$credentials = json_decode(file_get_contents($path), true, flags: JSON_THROW_ON_ERROR);
$failed = false;
foreach ($credentials as $role => $data) {
    $role = $role === 'fines' ? 'society_treasurer' : $role;
    $user = User::where('email', $data['email'])->where('role', $role)->first();
    if (! $user || ! $user->canSignIn() || ! Hash::check($data['password'], $user->password)) {
        fwrite(STDERR, $role.': '.$data['email']." - initial credentials no longer valid (account changed, disabled or missing). Use the current password; restarting/reseeding does not reset it.\n");
        $failed = true;

        continue;
    }
    echo $role.': '.$data['email'].' / '.$data['password']." [verified]\n";
}
exit($failed ? 1 : 0);
