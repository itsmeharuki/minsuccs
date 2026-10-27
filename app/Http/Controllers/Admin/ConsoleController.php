<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Academics\Student;
use App\Infrastructure\Content\Database\EditorialRecord;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class ConsoleController
{
    public function dashboard()
    {
        return Inertia::render('admin/Console', ['section' => 'dashboard', 'stats' => ['students' => Student::count(), 'published' => EditorialRecord::visibleTo('public')->count(), 'drafts' => EditorialRecord::where('status', 'draft')->count()], 'fines' => FineController::summary(), 'recent' => EditorialRecord::orderByDesc('updated_at')->limit(6)->get(['id', 'kind', 'title', 'status', 'updated_at'])]);
    }

    public function students(Request $request)
    {
        $request->validate(['q' => ['nullable', 'string', 'max:120']]);

        return Inertia::render('admin/Console', ['section' => 'students', 'students' => DB::table('students')->join('users', 'users.id', '=', 'students.user_id')->when($request->filled('q'), fn ($q) => $q->where(fn ($q) => $q->where('users.name', 'like', '%'.$request->q.'%')->orWhere('students.student_number', 'like', '%'.$request->q.'%')))->select('students.id', 'students.student_number', 'students.program', 'students.year_level', 'users.name', 'users.email', 'users.active')->orderBy('students.student_number')->paginate(20)->withQueryString(), 'search' => $request->string('q')->toString()]);
    }

    public function audits()
    {
        return Inertia::render('admin/Console', ['section' => 'audit-logs', 'audits' => DB::table('audit_logs')->leftJoin('users', 'users.id', '=', 'audit_logs.actor_id')->orderByDesc('audit_logs.id')->select('audit_logs.id', 'audit_logs.action', 'audit_logs.subject_type', 'audit_logs.subject_id', 'audit_logs.created_at', 'users.name as actor')->paginate(25)]);
    }

    public function settings()
    {
        return Inertia::render('admin/Console',['section' => 'settings']);
    }
}
