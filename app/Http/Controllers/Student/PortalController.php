<?php

namespace App\Http\Controllers\Student;

use App\Domain\Academics\Student;
use App\Domain\Content\Contracts\AnnouncementReader;
use App\Domain\Content\Contracts\EventReader;
use App\Domain\Content\Contracts\PageReader;
use App\Domain\Fines\StudentFines;
use App\Http\Requests\UpdateStudentProfileRequest;
use App\Services\Identity\UpdateStudentProfile;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;

class PortalController
{
    public function __construct(private AnnouncementReader $announcements, private EventReader $events) {}

    public function dashboard(Request $request, StudentFines $fines, PageReader $pages)
    {
        $request->validate(['q' => 'nullable|string|max:120']);
        $search = $request->string('q')->trim()->toString();

        return Inertia::render('student/Portal', ['section' => 'dashboard', 'profile' => Student::where('user_id', $request->user()->id)->first()?->only('student_number', 'program', 'year_level', 'section'), 'search' => $search, 'announcements' => $search !== '' ? $pages->listing('announcements', 'students', $search) : $this->announcements->announcements('students'), 'events' => $search !== '' ? $pages->listing('events', 'students', $search) : $this->events->events('students'), 'fineSummary' => $fines->summary($request->user()), 'finePreview' => $fines->preview($request->user())]);
    }

    public function fines(Request $request, StudentFines $fines)
    {
        $data = $request->validate(['q' => 'nullable|string|max:120', 'view' => 'nullable|in:current,history', 'semester' => 'nullable|integer|min:1']);
        $search = $request->string('q')->trim()->toString();
        $history = ($data['view'] ?? 'current') === 'history';

        return Inertia::render('student/Portal', ['section' => 'fines', 'search' => $search, 'fines' => $fines->forStudent($request->user(), $history, isset($data['semester']) ? (int) $data['semester'] : null, $search), 'fineSummary' => $fines->summary($request->user()), 'fineView' => $history ? 'history' : 'current', 'finePeriods' => $fines->historyPeriods($request->user()), 'finePeriod' => $history ? ($data['semester'] ?? null) : null]);
    }

    public function content(Request $request, PageReader $pages, string $kind)
    {
        $request->validate(['q' => 'nullable|string|max:120', 'page' => 'nullable|integer|min:1']);
        $search = $request->string('q')->trim()->toString();

        return Inertia::render('student/Portal', ['section' => $kind, 'search' => $search, 'records' => $pages->listing($kind, 'students', $search, $request->integer('page', 1))]);
    }

    public function detail(PageReader $pages, string $kind, string $slug)
    {
        $record = $pages->find($kind, $slug, 'students');
        abort_unless($record, 404);

        return Inertia::render('student/Portal', ['section' => $kind, 'record' => $record]);
    }

    public function profile(Request $request)
    {
        $student = Student::where('user_id', $request->user()->id)->first();
        $names = $request->user()->only('first_name', 'middle_name', 'last_name');
        // Older accounts may only have a display name; preserve it in the editor.
        if (! array_filter($names, fn ($value) => filled($value))) {
            $parts = preg_split('/\s+/u', trim($request->user()->name), -1, PREG_SPLIT_NO_EMPTY);
            $names['last_name'] = count($parts) > 1 ? array_pop($parts) : '';
            $names['first_name'] = implode(' ', $parts);
        }

        return Inertia::render('student/Portal', ['section' => 'profile', 'profileEdit' => [...$names, ...($student?->only('year_level', 'section') ?? ['year_level' => null, 'section' => null])], 'profile' => $student?->only('student_number', 'program', 'year_level', 'section')]);
    }

    public function updateProfile(UpdateStudentProfileRequest $request, UpdateStudentProfile $update)
    {
        $update->handle($request->user(), $request->validated());

        return redirect('/student/profile')->with('success', 'Profile updated.');
    }

    public function updateAvatar(Request $request)
    {
        $request->validate([
            'avatar' => ['required', 'image', 'mimes:jpeg,png,webp,jpg', 'extensions:jpeg,png,webp,jpg', 'max:5120', 'dimensions:max_width=2048,max_height=2048'],
        ]);

        $user = $request->user();

        $previous = $user->avatar;
        $file = $request->file('avatar');
        // Derive the extension from validated bytes, never the client filename.
        $filename = Str::uuid().'.'.$file->extension();
        $path = Storage::disk('public')->putFileAs('avatars', $file, $filename);
        abort_unless($path, 503, 'Unable to save your profile picture. Please try again.');

        try {
            $user->forceFill(['avatar' => $path])->saveOrFail();
        } catch (\Throwable $exception) {
            Storage::disk('public')->delete($path);
            throw $exception;
        }
        if ($previous && $previous !== $path) {
            Storage::disk('public')->delete($previous);
        }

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
