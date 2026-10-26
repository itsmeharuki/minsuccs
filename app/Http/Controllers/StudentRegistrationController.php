<?php

namespace App\Http\Controllers;

use App\Http\Requests\RegisterStudentRequest;
use App\Models\StudentRegistration;
use App\Models\User;
use App\Services\Identity\StudentRegistrationService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class StudentRegistrationController
{
    public function create()
    {
        return Inertia::render('auth/Register');
    }

    public function store(RegisterStudentRequest $request, StudentRegistrationService $service)
    {
        $registration = $service->start($request->validated(), $request->session()->get('registration_id'));
        $request->session()->put('registration_id', $registration->id);

        return redirect('/register/verify');
    }

    public function status(Request $request)
    {
        $registration = $this->registration($request);
        if ($registration->verified_at) {
            $user = User::find($registration->user_id);

            return Inertia::render('auth/RegistrationStatus', ['status' => $user?->approval_status ?? 'unavailable']);
        }
        if (! $registration->payload) {
            return redirect('/register');
        }
        $email = $registration->payload['email'];
        [$local,$domain] = explode('@', $email, 2);

        return Inertia::render('auth/VerifyRegistration', ['email' => mb_substr($local, 0, 1).'***@'.$domain, 'resendAt' => $registration->sent_at?->addSeconds(config('registration.resend_seconds'))->toIso8601String()]);
    }

    public function verify(Request $request, StudentRegistrationService $service)
    {
        $request->validate(['code' => ['required', 'digits:6']]);
        $service->verify($this->registration($request)->id, $request->string('code')->toString());

        return redirect('/register/verify');
    }

    public function resend(Request $request, StudentRegistrationService $service)
    {
        $service->resend($this->registration($request)->id);

        return back()->with('success', 'A new verification code has been sent.');
    }

    private function registration(Request $request): StudentRegistration
    {
        $id = $request->session()->get('registration_id');
        abort_unless($id, 404);

        return StudentRegistration::findOrFail($id);
    }
}
