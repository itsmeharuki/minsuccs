<?php

namespace App\Http\Controllers\Student;

use App\Domain\Academics\ReleasedGrades;
use App\Domain\Academics\Student;
use App\Domain\Content\Contracts\AnnouncementReader;
use App\Domain\Content\Contracts\EventReader;
use App\Domain\Content\Contracts\PageReader;
use App\Domain\Fines\StudentFines;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class PortalController
{
    public function __construct(private AnnouncementReader $announcements, private EventReader $events) {}

    public function dashboard(Request $request, StudentFines $fines)
    {
        return Inertia::render('student/Portal', ['section' => 'dashboard', 'announcements' => $this->announcements->announcements('students'), 'events' => $this->events->events('students'), 'fineSummary' => $fines->summary($request->user())]);
    }

    public function fines(Request $request, StudentFines $fines)
    {
        $data = $request->validate(['view' => 'nullable|in:current,history', 'semester' => 'nullable|integer|min:1']);
        $history = ($data['view'] ?? 'current') === 'history';

        return Inertia::render('student/Portal', ['section' => 'fines', 'fines' => $fines->forStudent($request->user(), $history, isset($data['semester']) ? (int) $data['semester'] : null), 'fineSummary' => $fines->summary($request->user()), 'fineView' => $history ? 'history' : 'current', 'finePeriods' => $fines->historyPeriods($request->user()), 'finePeriod' => $history ? ($data['semester'] ?? null) : null]);
    }

    public function grades(Request $request, ReleasedGrades $grades)
    {
        return Inertia::render('student/Portal', ['section' => 'grades', 'grades' => $grades->forStudent($request->user())]);
    }

    public function content(Request $request, PageReader $pages, string $kind)
    {
        return Inertia::render('student/Portal', ['section' => $kind, 'records' => $pages->listing($kind, 'students', page: $request->integer('page', 1))]);
    }

    public function detail(PageReader $pages, string $kind, string $slug)
    {
        $record = $pages->find($kind, $slug, 'students');
        abort_unless($record, 404);

        return Inertia::render('student/Portal', ['section' => $kind, 'record' => $record]);
    }

    public function profile(Request $request)
    {
        return Inertia::render('student/Portal', ['section' => 'profile', 'profile' => Student::where('user_id', $request->user()->id)->first()?->only('student_number', 'program', 'year_level', 'section')]);
    }

    public function updateAvatar(Request $request)
    {
        $request->validate([
            'avatar' => ['required', 'image', 'mimes:jpeg,png,webp,jpg', 'max:5120'],
        ]);

        $user = $request->user();

        if ($user->avatar && Storage::disk('public')->exists($user->avatar)) {
            Storage::disk('public')->delete($user->avatar);
        }

        $file = $request->file('avatar');
        $ext = $file->getClientOriginalExtension() ?: 'webp';
        $filename = $user->id.'_'.time().'.'.$ext;

        Storage::disk('public')->putFileAs('avatars', $file, $filename);

        $user->forceFill(['avatar' => 'avatars/'.$filename])->save();

        return back()->with('success', 'Profile picture updated successfully.');
    }

    public function destroyAvatar(Request $request)
    {
        $user = $request->user();

        if ($user->avatar && Storage::disk('public')->exists($user->avatar)) {
            Storage::disk('public')->delete($user->avatar);
        }

        $user->forceFill(['avatar' => null])->save();

        return back()->with('success', 'Profile picture removed.');
    }

    public function settings()
    {
        return Inertia::render('student/Portal', ['section' => 'settings']);
    }
}
