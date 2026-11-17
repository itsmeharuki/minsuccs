<?php

namespace App\Domain\Fines;

use App\Services\Fines\ResetFines;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/** Administrator views of fines for the CMS utility and college overview. */
final class FineReports
{
    private function authorize(): void
    {
        abort_unless(auth()->user()?->canManageFines(), 403);
    }

    public function summary(): array
    {
        $this->authorize();
        $unpaid = app(FineAccess::class)->fines(auth()->user())->whereNull('fine_reset_id')->where('status', 'unpaid');

        return [
            'unpaid_total' => number_format((float) (clone $unpaid)->sum('amount'), 2, '.', ''),
            'unpaid_students' => (clone $unpaid)->distinct()->count('student_id'),
            'paid_total' => number_format((float) app(FineAccess::class)->fines(auth()->user())->whereNull('fine_reset_id')->where('status', 'paid')->sum('amount'), 2, '.', ''),
        ];
    }

    public function page(Request $request): array
    {
        $this->validateRequest($request);
        $history = $request->input('view') === 'history';
        $scopedStudents = app(FineAccess::class)->students(auth()->user())
            ->when($request->filled('year_level'), fn ($q) => $q->where('students.year_level', $request->integer('year_level')))
            ->when($request->filled('section'), fn ($q) => $q->where('students.section', $request->input('section')));
        $activity = $request->input('view') === 'activity';
        $movements = $activity ? DB::table('audit_logs')
            ->leftJoin('users as actors', 'actors.id', '=', 'audit_logs.actor_id')
            ->join('fines as records', 'records.id', '=', 'audit_logs.subject_id')
            ->join('students as owners', 'owners.id', '=', 'records.student_id')
            ->join('users as student_users', 'student_users.id', '=', 'owners.user_id')
            ->where('audit_logs.subject_type', 'fine')
            ->when($request->filled('fine_id'), fn ($q) => $q->where('audit_logs.subject_id', $request->integer('fine_id')))
            ->when($request->filled('movement'), fn ($q) => $q->where('audit_logs.action', $request->input('movement')))
            ->whereIn('audit_logs.action', ['fine.created', 'fine.updated', 'fine.archived'])
            ->whereIn('audit_logs.subject_id', app(FineAccess::class)->fines(auth()->user())->whereIn('fines.student_id', (clone $scopedStudents)->select('students.id'))->select('fines.id'))
            // Both sides of a student reassignment must remain within the viewer's scope.
            ->whereIn('metadata->student_id', app(FineAccess::class)->students(auth()->user())->select('students.id'))
            ->where(fn ($q) => $q->whereNull('metadata->before->student_id')->orWhereIn('metadata->before->student_id', app(FineAccess::class)->students(auth()->user())->select('students.id')))
            ->when($request->filled('q'), fn ($q) => $q->whereIn('audit_logs.subject_id', app(FineAccess::class)->fines(auth()->user())->whereHas('student', fn ($q) => $q->where('student_number', 'like', '%'.$request->q.'%')->orWhereHas('user', fn ($q) => $q->where('name', 'like', '%'.$request->q.'%')))->select('fines.id')))
            ->orderByDesc('audit_logs.id')->select('audit_logs.*', 'actors.name as actor_name', 'owners.student_number', 'student_users.name as student_name')->paginate(20)->withQueryString() : null;
        $fines = $this->recordsQuery($request)->paginate(20)->withQueryString();
        $editing = $request->filled('edit') ? app(FineAccess::class)->fines(auth()->user())->with('student:id,student_number')->whereNull('fine_reset_id')->findOrFail($request->integer('edit')) : null;

        return (! $history && ! $activity ? app(FinePaymentOverview::class)->page($request) : []) + [
            'fines' => $fines,
            'summary' => $this->summary(),
            'search' => $request->string('q')->toString(),
            'status' => $request->string('status')->toString(),
            'editing' => $editing,
            'history' => $history,
            'activity' => $activity,
            'movements' => $movements,
            'fineSections' => app(FineAccess::class)->students(auth()->user())->whereNotNull('section')->where('section', '!=', '')->distinct()->orderBy('section')->pluck('section'),
            'selectedPeriod' => $history && auth()->user()->role !== 'homeroom_treasurer' && $request->filled('semester') ? FineReset::find($request->integer('semester')) : null,
            'resetPreview' => auth()->user()->role === 'admin' && $request->boolean('reset') ? app(ResetFines::class)->preview(auth()->user()) : null,
            'periods' => FineReset::when(auth()->user()->role === 'homeroom_treasurer', fn ($query) => $query->whereIn('id', app(FineAccess::class)->fines(auth()->user())->whereNotNull('fine_reset_id')->select('fine_reset_id')))->orderByDesc('closed_at')->get(['id', 'academic_year', 'semester', 'closed_at']),
            'students' => app(FineAccess::class)->students(auth()->user())->join('users', 'users.id', '=', 'students.user_id')->orderBy('students.student_number')->limit(2000)->get(['students.student_number', 'users.name']),
            'today' => now()->toDateString(),
        ];
    }

    public function validateRequest(Request $request): void
    {
        $this->authorize();
        $request->validate(['q' => 'nullable|string|max:120', 'status' => 'nullable|in:unpaid,paid,waived', 'edit' => 'nullable|integer', 'view' => 'nullable|in:current,history,activity', 'semester' => 'nullable|integer|min:1', 'year_level' => 'nullable|integer|between:1,4', 'section' => 'nullable|string|max:40', 'fine_id' => 'nullable|integer|min:1', 'movement' => 'nullable|in:fine.created,fine.updated,fine.archived', 'payment_status' => 'nullable|in:unpaid,paid,waived,no_fines']);
    }

    public function recordsQuery(Request $request): Builder
    {
        $this->validateRequest($request);
        $history = $request->input('view') === 'history';

        return app(FineAccess::class)->fines($request->user())->join('students', 'students.id', '=', 'fines.student_id')->join('users', 'users.id', '=', 'students.user_id')
            ->when($request->filled('year_level'), fn ($q) => $q->where('students.year_level', $request->integer('year_level')))
            ->when($request->filled('section'), fn ($q) => $q->where('students.section', $request->input('section')))
            ->leftJoin('fine_resets', 'fine_resets.id', '=', 'fines.fine_reset_id')
            ->when($history, fn ($q) => $q->whereNotNull('fines.fine_reset_id'), fn ($q) => $q->whereNull('fines.fine_reset_id'))
            ->when($history && $request->filled('semester'), fn ($q) => $q->where('fines.fine_reset_id', $request->integer('semester')))
            ->when($request->filled('q'), fn ($q) => $q->where(fn ($q) => $q->where('users.name', 'like', '%'.$request->input('q').'%')->orWhere('students.student_number', 'like', '%'.$request->input('q').'%')->orWhere('fines.violation', 'like', '%'.$request->input('q').'%')))
            ->when($request->filled('status'), fn ($q) => $q->where('fines.status', $request->input('status')))
            ->orderByDesc('fines.issued_on')->orderByDesc('fines.id')
            ->select('fines.id', 'fines.violation', 'fines.amount', 'fines.issued_on', 'fines.status', 'fines.settled_on', 'students.student_number', 'students.year_level', 'students.section', 'users.name', 'fine_resets.academic_year', 'fine_resets.semester', 'fine_resets.closed_at');
    }
}
