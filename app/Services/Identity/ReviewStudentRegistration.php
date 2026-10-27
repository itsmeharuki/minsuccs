<?php

namespace App\Services\Identity;

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class ReviewStudentRegistration
{
    public function handle(User $actor, int $id, string $decision, ?string $reason): void
    {
        abort_unless($actor->isAdministrator(), 403);
        DB::transaction(function () use ($actor, $id, $decision, $reason) {
            $user = User::whereKey($id)->lockForUpdate()->firstOrFail();
            abort_unless($user->role === 'student' && $user->email_verified_at, 404);
            if ($user->approval_status !== 'pending') {
                throw ValidationException::withMessages(['decision' => 'This registration has already been reviewed. Reload the list.']);
            }
            $user->forceFill(['approval_status' => $decision, 'active' => $decision === 'approved', 'reviewed_by' => $actor->id, 'reviewed_at' => now(), 'rejection_reason' => $decision === 'rejected' ? $reason : null])->save();
            DB::table('audit_logs')->insert(['actor_id' => $actor->id, 'action' => 'registration.'.$decision, 'subject_type' => 'user', 'subject_id' => $user->id, 'created_at' => now()]);
        });
    }
}
