<?php

namespace App\Services\Administration;

use App\Domain\Academics\Student;
use App\Domain\Fines\FineReports;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

final class AdministrationQueries
{
    private function authorize(): void
    {
        abort_unless(auth()->user()?->isAdministrator(), 403);
    }

    public function overview(Request $request): array
    {
        return $this->studentCounts() + ['fines' => app(FineReports::class)->summary()];
    }

    public function studentCounts(): array
    {
        $this->authorize();

        return ['students' => Student::count(), 'pending' => User::where('role', 'student')->where('approval_status', 'pending')->whereNotNull('email_verified_at')->count()];
    }

    public function students(Request $request): array
    {
        $this->authorize();
        $request->validate(['q' => 'nullable|string|max:120']);

        return ['search' => $request->string('q')->toString(), 'students' => DB::table('students')->join('users', 'users.id', '=', 'students.user_id')->leftJoin('academic_programs', 'academic_programs.id', '=', 'students.program_id')->when($request->filled('q'), fn ($q) => $q->where(fn ($q) => $q->where('users.name', 'like', '%'.$request->q.'%')->orWhere('students.student_number', 'like', '%'.$request->q.'%')))->select('students.student_number', 'academic_programs.name as program', 'students.year_level', 'students.section', 'users.name', 'users.email', 'users.active')->orderBy('students.student_number')->paginate(20)->withQueryString()];
    }

    public function audits(Request $request): array
    {
        abort_unless(auth()->user()?->isSuperAdministrator(), 403);

        $request->validate(['q' => 'nullable|string|max:120']);
        $search = $request->string('q')->trim()->toString();

        return ['search' => $search, 'audits' => DB::table('audit_logs')->leftJoin('users', 'users.id', '=', 'audit_logs.actor_id')->when($search !== '', fn ($query) => $query->where(fn ($q) => $q->where('audit_logs.action', 'like', '%'.$search.'%')->orWhere('users.name', 'like', '%'.$search.'%')->orWhere('audit_logs.subject_type', 'like', '%'.$search.'%')->orWhere('audit_logs.subject_id', 'like', '%'.$search.'%')))->orderByDesc('audit_logs.id')->select('audit_logs.action', 'audit_logs.subject_type', 'audit_logs.subject_id', 'audit_logs.metadata', 'audit_logs.created_at', 'users.name as actor')->paginate(25)->withQueryString()];
    }

    public function approvals(Request $request): array
    {
        $this->authorize();
        $request->validate(['q' => 'nullable|string|max:120', 'status' => 'nullable|in:pending,approved,rejected']);
        $status = $request->input('status', 'pending');
        $rows = DB::table('users')->join('students', 'students.user_id', '=', 'users.id')->where('users.role', 'student')->whereNotNull('users.email_verified_at')->where('users.approval_status', $status)
            ->when($request->filled('q'), fn ($query) => $query->where(fn ($q) => $q->where('users.name', 'like', '%'.$request->q.'%')->orWhere('students.student_number', 'like', '%'.$request->q.'%')))
            ->select('users.id', 'users.name', 'users.first_name', 'users.middle_name', 'users.last_name', 'users.email', 'users.created_at', 'users.reviewed_at', 'users.rejection_reason', 'students.student_number', 'students.year_level', 'students.section')->orderBy('users.id')->paginate(20)->withQueryString();

        return ['registrations' => $rows, 'status' => $status, 'search' => $request->string('q')->toString()];
    }

    public function administrators(Request $request): array
    {
        abort_unless(auth()->user()?->isSuperAdministrator(), 403);

        $request->validate(['q' => 'nullable|string|max:120']);
        $search = $request->string('q')->trim()->toString();

        return ['search' => $search, 'administrators' => User::whereIn('role', ['admin', 'super_admin', 'society_treasurer', 'homeroom_treasurer'])->when($search !== '', fn ($query) => $query->where(fn ($q) => $q->where('name', 'like', '%'.$search.'%')->orWhere('email', 'like', '%'.$search.'%')->orWhere('role', 'like', '%'.str_replace(' ', '_', $search).'%')))->orderBy('id')->paginate(20)->withQueryString()];
    }
}
