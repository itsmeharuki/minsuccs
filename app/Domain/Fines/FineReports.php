<?php

namespace App\Domain\Fines;

use App\Services\Fines\ResetFines;
use Illuminate\Http\Request;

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
        $this->authorize();
        $request->validate(['q' => 'nullable|string|max:120', 'status' => 'nullable|in:unpaid,paid,waived', 'edit' => 'nullable|integer', 'view' => 'nullable|in:current,history', 'semester' => 'nullable|integer|min:1']);
        $history = $request->input('view') === 'history';
        $fines = app(FineAccess::class)->fines(auth()->user())->join('students', 'students.id', '=', 'fines.student_id')->join('users', 'users.id', '=', 'students.user_id')
            ->leftJoin('fine_resets', 'fine_resets.id', '=', 'fines.fine_reset_id')
            ->when($history, fn ($q) => $q->whereNotNull('fines.fine_reset_id'), fn ($q) => $q->whereNull('fines.fine_reset_id'))
            ->when($history && $request->filled('semester'), fn ($q) => $q->where('fines.fine_reset_id', $request->integer('semester')))
            ->when($request->filled('q'), fn ($q) => $q->where(fn ($q) => $q->where('users.name', 'like', '%'.$request->q.'%')->orWhere('students.student_number', 'like', '%'.$request->q.'%')->orWhere('fines.violation', 'like', '%'.$request->q.'%')))
            ->when($request->filled('status'), fn ($q) => $q->where('fines.status', $request->status))
            ->orderByDesc('fines.issued_on')->orderByDesc('fines.id')
            ->select('fines.id', 'fines.violation', 'fines.amount', 'fines.issued_on', 'fines.status', 'fines.settled_on', 'students.student_number', 'students.year_level', 'students.section', 'users.name', 'fine_resets.academic_year', 'fine_resets.semester', 'fine_resets.closed_at')
            ->paginate(20)->withQueryString();
        $editing = $request->filled('edit') ? app(FineAccess::class)->fines(auth()->user())->with('student:id,student_number')->whereNull('fine_reset_id')->findOrFail($request->integer('edit')) : null;

        return [
            'fines' => $fines,
            'summary' => $this->summary(),
            'search' => $request->string('q')->toString(),
            'status' => $request->string('status')->toString(),
            'editing' => $editing,
            'history' => $history,
            'selectedPeriod' => $history && auth()->user()->role !== 'homeroom_treasurer' && $request->filled('semester') ? FineReset::find($request->integer('semester')) : null,
            'resetPreview' => auth()->user()->role === 'admin' && $request->boolean('reset') ? app(ResetFines::class)->preview(auth()->user()) : null,
            'periods' => FineReset::when(auth()->user()->role === 'homeroom_treasurer', fn ($query) => $query->whereIn('id', app(FineAccess::class)->fines(auth()->user())->whereNotNull('fine_reset_id')->select('fine_reset_id')))->orderByDesc('closed_at')->get(['id', 'academic_year', 'semester', 'closed_at']),
            'students' => app(FineAccess::class)->students(auth()->user())->join('users', 'users.id', '=', 'students.user_id')->orderBy('students.student_number')->limit(2000)->get(['students.student_number', 'users.name']),
            'today' => now()->toDateString(),
        ];
    }
}
