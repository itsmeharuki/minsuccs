<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;
use Symfony\Component\HttpFoundation\Response;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        // Public React and the native Statamic CP use different Inertia page registries.
        return 'ccs-public:'.parent::version($request);
    }

    public function handle(Request $request, \Closure $next): Response
    {
        return $request->is('cp', 'cp/*') ? $next($request) : parent::handle($request, $next);
    }

    public function share(Request $request): array
    {
        return [...parent::share($request), 'auth' => ['user' => $request->user()?->only('name', 'email', 'role')], 'flash' => ['success' => fn () => $request->session()->get('success')], 'campusBackground' => '/assets/images/campus-background.jpg'];
    }
}
