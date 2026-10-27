<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Fines\Fine;
use App\Http\Requests\SaveFineRequest;
use App\Services\Fines\SaveFine;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class FineController
{
    public function index(Request $request)
    {
        $request->validate(['q' => ['nullable', 'string', 'max:120'], 'status' => ['nullable', 'in:unpaid,paid,waived']]);
        $fines = DB::table('fines')->join('students', 'students.id', '=', 'fines.student_id')->join('users', 'users.id', '=', 'students.user_id')
            ->when($request->filled('q'), fn ($q) => $q->where(fn ($q) => $q->where('users.name', 'like', '%'.$request->q.'%')->orWhere('students.student_number', 'like', '%'.$request->q.'%')->orWhere('fines.violation', 'like', '%'.$request->q.'%')))
            ->when($request->filled('status'), fn ($q) => $q->where('fines.status', $request->status))
            ->orderByDesc('fines.issued_on')->orderByDesc('fines.id')
            ->select('fines.id', 'fines.violation', 'fines.amount', 'fines.issued_on', 'fines.status', 'fines.settled_on', 'students.student_number', 'users.name')
            ->paginate(20)->withQueryString();

        return Inertia::render('admin/Fines', ['fines' => $fines, 'summary' => self::summary(), 'search' => $request->string('q')->toString(), 'status' => $request->string('status')->toString()]);
    }

    public function create()
    {
        return Inertia::render('admin/FineEditor', ['students' => $this->studentOptions()]);
    }

    public function edit(Fine $fine)
    {
        $fine->load('student:id,student_number');

        return Inertia::render('admin/FineEditor', ['students' => $this->studentOptions(), 'fine' => [...$fine->only('id', 'violation', 'amount', 'status', 'reference', 'notes', 'source'), 'issued_on' => $fine->issued_on?->toDateString(), 'settled_on' => $fine->settled_on?->toDateString(), 'student_number' => $fine->student->student_number]]);
    }

    public function store(SaveFineRequest $request, SaveFine $save)
    {
        $save->execute($request->user(), $request->validated());

        return redirect('/admin/fines')->with('success', 'Fine recorded.');
    }

    public function update(SaveFineRequest $request, SaveFine $save, Fine $fine)
    {
        $save->execute($request->user(), $request->validated(), $fine);

        return redirect('/admin/fines')->with('success', 'Fine updated.');
    }

    /** Totals shared by the fines page and the admin dashboard. */
    public static function summary(): array
    {
        $unpaid = DB::table('fines')->where('status', 'unpaid');

        return [
            'unpaid_total' => number_format((float) (clone $unpaid)->sum('amount'), 2, '.', ''),
            'unpaid_students' => (clone $unpaid)->distinct()->count('student_id'),
            'paid_total' => number_format((float) DB::table('fines')->where('status', 'paid')->sum('amount'), 2, '.', ''),
        ];
    }

    private function studentOptions(): array
    {
        return DB::table('students')->join('users', 'users.id', '=', 'students.user_id')->orderBy('students.student_number')->limit(2000)->get(['students.student_number', 'users.name'])->all();
    }
}
