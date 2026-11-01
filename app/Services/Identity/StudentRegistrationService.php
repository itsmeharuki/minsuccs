<?php

namespace App\Services\Identity;

use App\Domain\Academics\Student;
use App\Mail\StudentVerificationCode;
use App\Models\StudentRegistration;
use App\Models\User;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

final class StudentRegistrationService
{
    public function start(array $data, ?string $previousId): StudentRegistration
    {
        $this->requireDelivery();
        $emailHash = hash('sha256', $data['email']);
        $this->limitEmails($emailHash);

        return DB::transaction(function () use ($data, $emailHash, $previousId) {
            $previous = $previousId ? StudentRegistration::whereKey($previousId)->lockForUpdate()->first() : null;
            if ($previous && ! $previous->verified_at) {
                $this->checkCooldown($previous);
                $previous->update(['payload' => null, 'otp_hash' => null]);
            }
            $registration = new StudentRegistration;
            $registration->id = (string) Str::uuid();
            $registration->email_hash = $emailHash;
            $registration->payload = collect($data)->except(['password_confirmation', 'website'])->merge(['password' => Hash::make($data['password'])])->all();
            $this->sendCode($registration, $data['email']);

            return $registration;
        });
    }

    public function resend(string $id): void
    {
        $this->requireDelivery();
        DB::transaction(function () use ($id) {
            $registration = StudentRegistration::whereKey($id)->lockForUpdate()->firstOrFail();
            abort_if($registration->verified_at || ! $registration->payload, 409);
            $this->checkCooldown($registration);
            $this->limitEmails($registration->email_hash);
            $this->sendCode($registration, $registration->payload['email']);
        });
    }

    public function verify(string $id, string $code): void
    {
        try {
            $error = DB::transaction(function () use ($id, $code) {
                $registration = StudentRegistration::whereKey($id)->lockForUpdate()->firstOrFail();
                if ($registration->verified_at) {
                    return null;
                } // A repeated request cannot create another user.
                if (! $registration->payload || ! $registration->otp_hash || $registration->otp_expires_at->lte(now())) {
                    return 'This code has expired. Request a new code.';
                }
                if ($registration->attempts >= config('registration.otp_attempts')) {
                    return 'Too many incorrect attempts. Request a new code.';
                }
                $registration->increment('attempts');
                if (! Hash::check($code, $registration->otp_hash)) {
                    return 'The verification code is incorrect.';
                }
                $data = $registration->payload;
                $this->requireSchoolEmail($data['email'], 'code');
                if (User::where('email', $data['email'])->exists() || Student::where('student_number', $data['student_number'])->exists()) {
                    return 'An account with this email or student ID already exists. Contact the college administrator.';
                }
                $user = new User;
                $user->forceFill([
                    'name' => implode(' ', array_filter([$data['first_name'], $data['middle_name'] ?? null, $data['last_name']])),
                    'first_name' => $data['first_name'], 'middle_name' => $data['middle_name'] ?? null, 'last_name' => $data['last_name'],
                    'email' => $data['email'], 'email_verified_at' => now(), 'password' => $data['password'],
                    'role' => 'student', 'active' => false, 'approval_status' => 'pending',
                ])->save();
                Student::create(['user_id' => $user->id, 'student_number' => $data['student_number'], 'year_level' => $data['year_level'], 'section' => trim($data['section'])]);
                $registration->update(['user_id' => $user->id, 'verified_at' => now(), 'payload' => null, 'otp_hash' => null, 'otp_expires_at' => null]);
                DB::table('audit_logs')->insert(['actor_id' => null, 'action' => 'registration.email_verified', 'subject_type' => 'user', 'subject_id' => $user->id, 'created_at' => now()]);

                return null;
            });
        } catch (UniqueConstraintViolationException) {
            $error = 'An account with this email or student ID already exists. Contact the college administrator.';
        }
        if ($error) {
            throw ValidationException::withMessages(['code' => $error]);
        }
    }

    private function sendCode(StudentRegistration $registration, string $email): void
    {
        $this->requireSchoolEmail($email);
        do {
            $code = (string) random_int(100000, 999999);
        } while ($registration->otp_hash && Hash::check($code, $registration->otp_hash));
        try {
            Mail::to($email)->send(new StudentVerificationCode($code));
        } catch (\Throwable) {
            Log::warning('Student registration OTP delivery failed.');
            throw ValidationException::withMessages(['email' => 'We could not send the verification email. Please try again later.']);
        }
        $registration->otp_hash = Hash::make($code);
        $registration->otp_expires_at = now()->addMinutes(config('registration.otp_minutes'));
        $registration->sent_at = now();
        $registration->attempts = 0;
        $registration->save();
    }

    private function requireSchoolEmail(string $email, string $field = 'email'): void
    {
        if (! Str::endsWith(strtolower(trim($email)), '@minsu.edu.ph')) {
            throw ValidationException::withMessages([$field => 'Use your @minsu.edu.ph email address. Start a new registration with your school email.']);
        }
    }

    private function limitEmails(string $hash): void
    {
        if (! RateLimiter::attempt('registration-mail:'.$hash, config('registration.emails_per_hour'), fn () => true, 3600)) {
            throw ValidationException::withMessages(['email' => 'Too many verification email requests. Please try again later.']);
        }
    }

    private function checkCooldown(StudentRegistration $registration): void
    {
        if ($registration->sent_at?->addSeconds(config('registration.resend_seconds'))->isFuture()) {
            throw ValidationException::withMessages(['email' => 'Wait a minute before requesting another code.']);
        }
    }

    private function requireDelivery(): void
    {
        if (config('registration.require_delivery') && ! in_array(config('mail.default'), ['smtp', 'sendmail', 'ses', 'ses-v2', 'postmark', 'resend', 'mailgun'], true)) {
            throw ValidationException::withMessages(['email' => 'Email verification is not available yet. Please contact the college administrator.']);
        }
    }
}
