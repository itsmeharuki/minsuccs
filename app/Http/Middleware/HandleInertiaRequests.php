<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    ...$user->only('name', 'email', 'role'),
                    'avatar' => $user->avatar ? Storage::disk('public')->url($user->avatar) : null,
                ] : null,
            ],
            'flash' => ['success' => fn () => $request->session()->get('success')],
            'campusBackground' => '/assets/images/campus-background.jpg',
        ];
    }
}
