<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class RequireRole
{
    public function handle(Request $request, Closure $next, string $role): Response
    {
        abort_unless($request->user()?->canSignIn() && ($role === 'admin' ? $request->user()->isAdministrator() : ($role === 'fines' ? in_array($request->user()->role, ['society_treasurer', 'homeroom_treasurer'], true) : $request->user()->role === $role)), 403);
        Inertia::encryptHistory();
        $response = in_array($role, ['super_admin', 'fines'], true) && $request->header('X-Inertia')
            ? Inertia::location($request->fullUrl())
            : $next($request);
        $response->headers->set('Cache-Control', 'private, no-store');
        $response->headers->set('X-Robots-Tag', 'noindex, nofollow');

        return $response;
    }
}
