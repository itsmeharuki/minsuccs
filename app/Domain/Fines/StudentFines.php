<?php

namespace App\Domain\Fines;

use App\Models\User;
use Illuminate\Support\Facades\DB;

/** Read-only view of the authenticated student's own fines; identity comes only from the session user. */
final class StudentFines
{
    public function preview(User $user): array
    {
        abort_unless($user->role === 'student' && $user->canSignIn(), 403);

        return $this->ownFines($user)->whereNull('fines.fine_reset_id')
            ->orderByRaw("case fines.status when 'unpaid' then 0 else 1 end")
            ->orderByDesc('fines.issued_on')->orderByDesc('fines.id')
            ->limit(5)->get(['fines.id', 'fines.violation', 'fines.amount', 'fines.issued_on', 'fines.status', 'fines.settled_on', 'fines.reference'])
            ->map(fn ($fine) => [...(array) $fine, 'amount' => number_format((float) $fine->amount, 2, '.', '')])->all();
    }

    public function forStudent(User $user, bool $history = false, ?int $resetId = null, string $search = ''): array
    {
        abort_unless($user->role === 'student' && $user->canSignIn(), 403);

        return $this->ownFines($user)
            ->leftJoin('fine_resets', 'fine_resets.id', '=', 'fines.fine_reset_id')
            ->when($history, fn ($q) => $q->whereNotNull('fines.fine_reset_id'), fn ($q) => $q->whereNull('fines.fine_reset_id'))
            ->when($history && $resetId, fn ($q) => $q->where('fines.fine_reset_id', $resetId))
            ->when($search !== '', fn ($query) => $query->where(fn ($q) => $q->where('fines.violation', 'like', '%'.$search.'%')->orWhere('fines.reference', 'like', '%'.$search.'%')->orWhere('fines.status', 'like', '%'.$search.'%')))
            ->orderByRaw("case fines.status when 'unpaid' then 0 else 1 end")
            ->orderByDesc('fines.issued_on')->orderByDesc('fines.id')
            ->select('fines.id', 'fines.violation', 'fines.amount', 'fines.issued_on', 'fines.status', 'fines.settled_on', 'fines.reference', 'fine_resets.academic_year', 'fine_resets.semester', 'fine_resets.closed_at')
            ->paginate(30)->withQueryString()->toArray();
    }

    public function summary(User $user): array
    {
        abort_unless($user->role === 'student' && $user->canSignIn(), 403);
        $unpaid = $this->ownFines($user)->whereNull('fines.fine_reset_id')->where('fines.status', 'unpaid');

        return ['unpaid_total' => number_format((float) (clone $unpaid)->sum('fines.amount'), 2, '.', ''), 'unpaid_count' => $unpaid->count()];
    }

    public function historyPeriods(User $user): array
    {
        abort_unless($user->role === 'student' && $user->canSignIn(), 403);

        return $this->ownFines($user)->join('fine_resets', 'fine_resets.id', '=', 'fines.fine_reset_id')
            ->select('fine_resets.id', 'fine_resets.academic_year', 'fine_resets.semester', 'fine_resets.closed_at')
            ->distinct()->orderByDesc('fine_resets.closed_at')->get()->toArray();
    }

    private function ownFines(User $user)
    {
        return DB::table('fines')->join('students', 'students.id', '=', 'fines.student_id')->where('students.user_id', $user->id);
    }
}
