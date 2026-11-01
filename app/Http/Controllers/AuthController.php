<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class AuthController
{
    public function create()
    {
        return Inertia::render('auth/Login', [
            'developmentSetup' => app()->environment('local')
                ? (config('database.default') === 'sqlite' && config('database.connections.sqlite.database') === '/var/www/html/database/runtime/database.sqlite' ? 'Docker' : 'Native')
                : null,
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate(['email' => ['required', 'email', 'max:255'], 'password' => ['required', 'string'], 'remember' => ['boolean']]);
        $key = 'login:'.Str::lower($data['email']).'|'.$request->ip();
        if (RateLimiter::tooManyAttempts($key, 5)) {
            throw ValidationException::withMessages(['email' => 'Too many attempts. Please try again in '.RateLimiter::availableIn($key).' seconds.']);
        }
        if (! Auth::attemptWhen(['email' => strtolower(trim($data['email'])), 'password' => $data['password']], fn ($user) => $user->canSignIn(), $data['remember'] ?? false)) {
            RateLimiter::hit($key, 60);
            if (app()->environment('local')) {
                $account = Auth::getProvider()->retrieveByCredentials(['email' => strtolower(trim($data['email']))]);
                Log::warning('Local sign-in rejected', [
                    'server' => $request->getHttpHost(),
                    'database_driver' => config('database.default'),
                    'reason' => ! $account ? 'account_not_found' : ($account->canSignIn() ? 'password_mismatch' : 'account_not_allowed'),
                ]);
            }
            throw ValidationException::withMessages(['email' => 'Unable to sign in with those credentials.']);
        }
        RateLimiter::clear($key);
        $request->session()->regenerate();
        $request->session()->put('password_hash_'.Auth::getDefaultDriver(), Auth::guard()->hashPasswordForCookie($request->user()->getAuthPassword()));

        return $request->user()->role === 'student' ? redirect($request->user()->homePath()) : Inertia::location($request->user()->homePath());
    }

    public function destroy(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        Inertia::clearHistory();

        return redirect('/');
    }

    public function password(Request $request)
    {
        abort_unless($request->user()->canSignIn(), 403);
        $data = $request->validate(['current_password' => ['required', 'current_password'], 'password' => ['required', 'confirmed', Password::min(12)->mixedCase()->numbers()]]);
        $request->user()->forceFill(['password' => Hash::make($data['password']), 'remember_token' => Str::random(60)])->save();
        $request->session()->regenerate();

        return back()->with('success', 'Your password has been updated.');
    }
}
