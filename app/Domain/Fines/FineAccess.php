<?php

namespace App\Domain\Fines;

use App\Domain\Academics\Student;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;

/** One server-owned student scope for fine reads, totals, selectors and writes. */
final class FineAccess
{
    public function students(User $actor): Builder
    {
        abort_unless($actor->canManageFines(), 403);
        $query = Student::query();
        if ($actor->role === 'homeroom_treasurer') {
            if (! $actor->fines_year_level || ! $actor->fines_section) {
                return $query->whereRaw('1 = 0');
            }
            $query->where('students.year_level', $actor->fines_year_level)->where('students.section', $actor->fines_section);
        }

        return $query;
    }

    public function fines(User $actor): Builder
    {
        return Fine::whereIn('fines.student_id', $this->students($actor)->select('students.id'));
    }
}
