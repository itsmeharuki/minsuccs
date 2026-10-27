<?php

namespace App\Domain\Academics;

use App\Models\User;
use Illuminate\Support\Facades\DB;

final class ReleasedGrades
{
    public function forStudent(User $user): array
    {
        abort_unless($user->role === 'student' && $user->canSignIn(), 403);

        return DB::table('grades')->join('enrollments', 'enrollments.id', '=', 'grades.enrollment_id')->join('students', 'students.id', '=', 'enrollments.student_id')
            ->join('subject_offerings', 'subject_offerings.id', '=', 'enrollments.subject_offering_id')->join('subjects', 'subjects.id', '=', 'subject_offerings.subject_id')->join('academic_terms', 'academic_terms.id', '=', 'subject_offerings.academic_term_id')
            ->where('students.user_id', $user->id)->where('grades.status', 'published')->whereNotNull('grades.published_at')->where('grades.published_at', '<=', now())
            ->orderByDesc('academic_terms.academic_year')->orderBy('academic_terms.name')->orderBy('subjects.code')
            ->select('subjects.code', 'subjects.title', 'subjects.units', 'academic_terms.academic_year', 'academic_terms.name as term', 'grades.value', 'grades.remark', 'grades.published_at')->paginate(30)->toArray();
    }
}
