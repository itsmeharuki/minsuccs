<?php

use App\Domain\Academics\Student;
use App\Domain\Fines\Fine;
use App\Models\User;
use Illuminate\Contracts\Console\Kernel;

require __DIR__.'/../../vendor/autoload.php';
$app = require __DIR__.'/../../bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();
if (! $app->environment('testing') || config('database.default') !== 'sqlite' || realpath(config('database.connections.sqlite.database')) !== realpath(storage_path('framework/testing/browser-testing.sqlite')) || ! getenv('BROWSER_TEST_PASSWORD')) {
    throw new RuntimeException('Payment simulation requires the isolated browser test database.');
}
$actor = User::where('email', 'fines@example.test')->sole();
$scenarios = [
    ['SIM-2A-UNPAID', 2, 'SYN-2A', [['unpaid', 50], ['unpaid', 25], ['paid', 10]]],
    ['SIM-2A-PAID', 2, 'SYN-2A', [['paid', 100]]],
    ['SIM-2A-CLEAR', 2, 'SYN-2A', []],
    ['SIM-2A-WAIVED', 2, 'SYN-2A', [['waived', 20]]],
    ['SIM-2B-UNPAID', 2, 'SYN-2B', [['unpaid', 120]]],
    ['SIM-2B-PAID', 2, 'SYN-2B', [['paid', 80]]],
    ['SIM-3A-UNPAID', 3, 'SYN-3A', [['unpaid', 60]]],
    ['SIM-3A-PAID', 3, 'SYN-3A', [['paid', 90]]],
];
foreach ($scenarios as [$number, $year, $section, $fines]) {
    $student = Student::where('student_number', $number)->first();
    if (! $student) {
        $user = new User;
        $user->forceFill(['name' => 'Simulation '.$number, 'email' => strtolower($number).'@example.test', 'role' => 'student', 'active' => true, 'password' => getenv('BROWSER_TEST_PASSWORD')])->save();
        $student = Student::create(['user_id' => $user->id, 'student_number' => $number, 'year_level' => $year, 'section' => $section]);
    }
    // This script cannot run against application/production data; only reset its own synthetic ledger.
    Fine::where('student_id', $student->id)->delete();
    foreach ($fines as [$status, $amount]) {
        Fine::create(['student_id' => $student->id, 'violation' => 'Simulation only — payment overview', 'amount' => $amount, 'status' => $status, 'issued_on' => now()->toDateString(), 'settled_on' => $status === 'paid' ? now()->toDateString() : null, 'updated_by' => $actor->id]);
    }
}
echo "Isolated payment simulation ready: 3 unpaid, 3 paid, 2 no fines, 1 waived.\n";
