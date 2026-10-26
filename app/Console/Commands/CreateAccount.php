<?php

namespace App\Console\Commands;

use App\Domain\Academics\Student;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;

class CreateAccount extends Command
{
    protected $signature = 'ccs:create-account';

    protected $description = 'Provision an approved administrator or student account interactively; no default passwords';

    public function handle(): int
    {
        $name = $this->ask('Approved account name');
        $email = $this->ask('Account email');
        $role = $this->choice('Role', ['student', 'admin', 'super_admin']);
        $number = $role === 'student' ? $this->ask('Institution-issued student number') : null;
        $password = $this->secret('Password (12+ characters, mixed case, and a number)');
        $validation = Validator::make(compact('name', 'email', 'role', 'number', 'password'), ['name' => 'required|string|max:255', 'email' => 'required|email|max:255|unique:users,email', 'role' => 'in:admin,super_admin,student', 'number' => $role === 'student' ? 'required|string|max:100|unique:students,student_number' : 'nullable', 'password' => ['required', Password::min(12)->mixedCase()->numbers()]]);
        if ($validation->fails()) {
            foreach ($validation->errors()->all() as $error) {
                $this->error($error);
            }

            return self::FAILURE;
        }
        DB::transaction(function () use ($name, $email, $role, $number, $password) {
            $user = new User;
            $user->forceFill(['name' => $name, 'email' => $email, 'password' => Hash::make($password), 'role' => $role, 'active' => true])->save();
            if ($role === 'student') {
                Student::create(['user_id' => $user->id, 'student_number' => $number]);
            } DB::table('audit_logs')->insert(['actor_id' => null, 'action' => 'account.provisioned.cli', 'subject_type' => 'user', 'subject_id' => $user->id, 'metadata' => json_encode(['role' => $role]), 'created_at' => now()]);
        });
        $this->info('Account created. Deliver access through the approved institutional channel.');

        return self::SUCCESS;
    }
}
