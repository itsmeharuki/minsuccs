<?php

namespace App\Console\Commands;

use App\Domain\Academics\Student;
use App\Models\User;
use App\Services\Identity\ProvisionStaffAccount;
use App\Support\DatabaseReadiness;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;
use RuntimeException;

class CreateAccount extends Command
{
    protected $signature = 'ccs:create-account';

    protected $description = 'Provision an approved staff or student account interactively; no default passwords';

    public function handle(): int
    {
        try {
            app(DatabaseReadiness::class)->assertReady();
        } catch (RuntimeException $exception) {
            $this->error($exception->getMessage());

            return self::FAILURE;
        }
        $name = $this->ask('Approved account name');
        $email = $this->ask('Account email');
        $role = $this->choice('Role', ['student', 'admin', 'super_admin', 'society_treasurer', 'homeroom_treasurer']);
        $number = $role === 'student' ? $this->ask('Institution-issued student number') : null;
        $password = $this->secret('Password (12+ characters, mixed case, and a number)');
        $validation = Validator::make(compact('name', 'email', 'role', 'number', 'password'), ['name' => 'required|string|max:255', 'email' => 'required|email|max:255|unique:users,email', 'role' => 'in:admin,super_admin,student,society_treasurer,homeroom_treasurer', 'number' => $role === 'student' ? 'required|string|max:100|unique:students,student_number' : 'nullable', 'password' => ['required', Password::min(12)->mixedCase()->numbers()]]);
        if ($validation->fails()) {
            foreach ($validation->errors()->all() as $error) {
                $this->error($error);
            }

            return self::FAILURE;
        }
        if ($role !== 'student') {
            try {
                $scope = $role === 'homeroom_treasurer' ? ['fines_year_level' => $this->ask('Assigned year level (1-4)'), 'fines_section' => $this->ask('Assigned section')] : [];
                app(ProvisionStaffAccount::class)->handle(compact('name', 'email', 'role', 'password') + $scope);
            } catch (ValidationException $exception) {
                $this->error(collect($exception->errors())->flatten()->first());

                return self::FAILURE;
            }
            $this->info('Account created. Deliver access through the approved institutional channel.');

            return self::SUCCESS;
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
