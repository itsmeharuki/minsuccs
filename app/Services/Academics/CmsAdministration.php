<?php

namespace App\Services\Academics;

use App\Domain\Academics\Student;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Statamic\Facades\Entry;

final class CmsAdministration
{
    private function authorize(): void
    {
        abort_unless(auth()->user()?->role === 'admin' && auth()->user()?->active, 403);
    }

    public function overview(Request $request): array
    {
        $this->authorize();

        return ['students' => Student::count(), 'entries' => Entry::query()->count(), 'drafts' => Entry::query()->where('published', false)->count(), 'recent' => Entry::query()->orderBy('last_modified', 'desc')->limit(6)->get()];
    }

    public function students(Request $request): array
    {
        $this->authorize();
        $request->validate(['q' => 'nullable|string|max:120']);

        return ['search' => $request->string('q')->toString(), 'students' => DB::table('students')->join('users', 'users.id', '=', 'students.user_id')->when($request->filled('q'), fn ($q) => $q->where(fn ($q) => $q->where('users.name', 'like', '%'.$request->q.'%')->orWhere('students.student_number', 'like', '%'.$request->q.'%')))->select('students.student_number', 'students.program', 'students.year_level', 'users.name', 'users.email', 'users.active')->orderBy('students.student_number')->paginate(20)->withQueryString()];
    }

    public function audits(Request $request): array
    {
        $this->authorize();

        return ['audits' => DB::table('audit_logs')->leftJoin('users', 'users.id', '=', 'audit_logs.actor_id')->orderByDesc('audit_logs.id')->select('audit_logs.action', 'audit_logs.subject_type', 'audit_logs.subject_id', 'audit_logs.metadata', 'audit_logs.created_at', 'users.name as actor')->paginate(25)];
    }
}
