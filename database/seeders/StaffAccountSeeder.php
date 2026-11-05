<?php

namespace Database\Seeders;

use App\Models\User;
use App\Services\Identity\ProvisionStaffAccount;
use App\Support\DatabaseReadiness;
use Illuminate\Database\Seeder;

class StaffAccountSeeder extends Seeder
{
    public function run(): void
    {
        app(DatabaseReadiness::class)->assertReady();
        foreach (['admin', 'super_admin', 'society_treasurer', 'homeroom_treasurer'] as $role) {
            $data = config('staff_accounts.'.$role);
            if (empty($data['email']) && empty($data['password'])) {
                continue;
            }
            $existing = User::where('email', strtolower(trim((string) $data['email'])))->first();
            if ($existing) {
                if ($existing->role !== $role) {
                    throw new \RuntimeException('Staff seed email is already assigned to a different role.');
                }

                continue; // Seeding never resets an existing password or reactivates an account.
            }
            app(ProvisionStaffAccount::class)->handle($data + ['role' => $role]);
        }
    }
}
