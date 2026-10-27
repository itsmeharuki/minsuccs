<?php

namespace App\Domain\Fines;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/** Administrator views of fines for the CMS utility and college overview. */
final class FineReports
{
    private function authorize(): void
    {
        abort_unless(auth()->user()?->isAdministrator(), 403);
    }

    public function summary(): array
    {
        $this->authorize();
        $unpaid = DB::table('fines')->where('status', 'unpaid');

        return [
            'unpaid_total' => number_format((float) (clone $unpaid)->sum('amount'), 2, '.', ''),
            'unpaid_students' => (clone $unpaid)->distinct()->count('student_id'),
            'paid_total' => number_format((float) DB::table('fines')->where('status', 'paid')->sum('amount'), 2, '.', ''),
        ];
    }

    public function page(Request $request): array
    {
        $this->authorize();
        $request->validate(['q' => 'nullable|string|max:120', 'status' => 'nullable|in:unpaid,paid,waived', 'edit' => 'nullable|integer']);
        $fines = DB::table('fines')->join('students', 'students.id', '=', 'fines.student_id')->join('users', 'users.id', '=', 'students.user_id')
            ->when($request->filled('q'), fn ($q) => $q->where(fn ($q) => $q->where('users.name', 'like', '%'.$request->q.'%')->orWhere('students.student_number', 'like', '%'.$request->q.'%')->orWhere('fines.violation', 'like', '%'.$request->q.'%')))
            ->when($request->filled('status'), fn ($q) => $q->where('fines.status', $request->status))
            ->orderByDesc('fines.issued_on')->orderByDesc('fines.id')
            ->select('fines.id', 'fines.violation', 'fines.amount', 'fines.issued_on', 'fines.status', 'fines.settled_on', 'students.student_number', 'users.name')
            ->paginate(20)->withQueryString();
        $editing = $request->filled('edit') ? Fine::with('student:id,student_number')->find($request->integer('edit')) : null;

        return [
            'fines' => $fines,
            'summary' => $this->summary(),
            'search' => $request->string('q')->toString(),
            'status' => $request->string('status')->toString(),
            'editing' => $editing,
            'students' => DB::table('students')->join('users', 'users.id', '=', 'students.user_id')->orderBy('students.student_number')->limit(2000)->get(['students.student_number', 'users.name']),
            'today' => now()->toDateString(),
        ];
    }
}
