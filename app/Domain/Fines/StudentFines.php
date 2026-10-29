<?php

namespace App\Domain\Fines;

use App\Models\User;
use Illuminate\Support\Facades\DB;

/** Read-only view of the authenticated student's own fines; identity comes only from the session user. */
final class StudentFines
{
    public function forStudent(User $user): array
    {
        abort_unless($user->role === 'student' && $user->active, 403);

        return $this->ownFines($user)
            ->orderByRaw("case fines.status when 'unpaid' then 0 else 1 end")
            ->orderByDesc('fines.issued_on')->orderByDesc('fines.id')
            ->select('fines.id', 'fines.violation', 'fines.amount', 'fines.issued_on', 'fines.status', 'fines.settled_on', 'fines.reference')
            ->paginate(30)->toArray();
    }

    public function summary(User $user): array
    {
        abort_unless($user->role === 'student' && $user->active, 403);
        $unpaid = $this->ownFines($user)->where('fines.status', 'unpaid');

        return ['unpaid_total' => number_format((float) (clone $unpaid)->sum('fines.amount'), 2, '.', ''), 'unpaid_count' => $unpaid->count()];
    }

    private function ownFines(User $user)
    {
        return DB::table('fines')->join('students', 'students.id', '=', 'fines.student_id')->where('students.user_id', $user->id);
    }
}
