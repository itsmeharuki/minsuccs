<?php

namespace App\Services\Identity;

use App\Domain\Academics\Student;
use App\Models\User;
use Illuminate\Contracts\Cache\LockTimeoutException;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class UpdateStudentProfile
{
    public function handle(User $actor, array $data): void
    {
        $assignment = array_intersect_key($data, array_flip(['year_level', 'section']));
        if (isset($assignment['year_level'])) {
            $assignment['year_level'] = (int) $assignment['year_level'];
        }
        $save = fn () => DB::transaction(function () use ($actor, $data, $assignment): void {
            $user = User::whereKey($actor->id)->lockForUpdate()->firstOrFail();
            abort_unless($user->role === 'student' && $user->canSignIn(), 403);
            $names = array_intersect_key($data, array_flip(['first_name', 'middle_name', 'last_name']));
            $user->forceFill([...$names, 'name' => implode(' ', array_filter([$names['first_name'], $names['middle_name'] ?? null, $names['last_name']]))]);
            $changed = $user->isDirty();
            $metadata = [];
            if ($assignment) {
                $student = Student::where('user_id', $user->id)->lockForUpdate()->first();
                if (! $student) {
                    throw ValidationException::withMessages(['section' => 'Your student record is unavailable. Contact the college administrator.']);
                }
                $before = $student->only('year_level', 'section');
                $student->fill($assignment);
                if ($student->isDirty()) {
                    $student->saveOrFail();
                    $changed = true;
                    $metadata = ['previous' => $before, 'updated' => $student->only('year_level', 'section')];
                }
            }
            if (! $changed) {
                return;
            }
            if ($user->isDirty()) {
                $user->saveOrFail();
            }
            DB::table('audit_logs')->insert(['actor_id' => $user->id, 'action' => 'student.profile_updated', 'subject_type' => 'user', 'subject_id' => $user->id, 'metadata' => $metadata ? json_encode($metadata) : null, 'created_at' => now()]);
        });
        if (! $assignment) {
            $save();

            return;
        }
        try {
            // Assignment changes and fine writes must observe a consistent student scope.
            Cache::lock('ccs-fines-ledger', 120)->block(5, $save);
        } catch (LockTimeoutException) {
            throw ValidationException::withMessages(['section' => 'Student records are being updated. Please try again.']);
        }
    }
}
