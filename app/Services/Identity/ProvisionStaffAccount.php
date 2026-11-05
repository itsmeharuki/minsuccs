<?php

namespace App\Services\Identity;

use App\Models\User;
use App\Support\DatabaseReadiness;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;

final class ProvisionStaffAccount
{
    /** A null actor is reserved for trusted CLI/seeder bootstrap. */
    public function handle(array $data, ?User $actor = null): User
    {
        abort_if($actor && ! $actor->isSuperAdministrator(), 403);
        app(DatabaseReadiness::class)->assertReady();
        $section = $data['fines_section'] ?? '';
        $data['fines_section'] = is_string($section) ? trim($section) : $section;
        $data['email'] = strtolower(trim((string) ($data['email'] ?? '')));
        $data = Validator::make($data, [
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:users,email',
            'role' => 'required|in:admin,super_admin,society_treasurer,homeroom_treasurer',
            'fines_year_level' => 'exclude_unless:role,homeroom_treasurer|required|integer|between:1,4',
            'fines_section' => 'exclude_unless:role,homeroom_treasurer|required|string|max:64',
            'password' => ['required', Password::min(12)->mixedCase()->numbers()],
        ])->validate();
        if ($data['role'] === 'admin' && User::where('role', 'admin')->exists()) {
            throw ValidationException::withMessages(['role' => 'A CMS admin already exists. Only one CMS account is allowed.']);
        }
        try {
            return DB::transaction(function () use ($data, $actor) {
                $user = new User;
                $user->forceFill($data + ['active' => true, 'approval_status' => 'approved', 'email_verified_at' => now()])->save();
                DB::table('audit_logs')->insert(['actor_id' => $actor?->id, 'action' => in_array($user->role, ['society_treasurer', 'homeroom_treasurer'], true) ? 'staff.created' : 'administrator.created', 'subject_type' => 'user', 'subject_id' => $user->id, 'metadata' => json_encode(['role' => $user->role, 'fines_year_level' => $user->fines_year_level, 'fines_section' => $user->fines_section]), 'created_at' => now()]);

                return $user;
            });
        } catch (QueryException $exception) {
            if ($data['role'] === 'admin' && User::where('role', 'admin')->exists()) {
                throw ValidationException::withMessages(['role' => 'A CMS admin already exists. Only one CMS account is allowed.']);
            }
            throw $exception;
        }
    }
}
