<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RequireCmsAdministrator
{
    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->user()) {
            return redirect('/login');
        }
        abort_unless($request->user()->active && $request->user()->role === 'admin', 403);
        // The single CMS identity is provisioned by Laravel, never native CP tools.
        abort_if($request->is('cp/users', 'cp/users/*', 'cp/roles', 'cp/roles/*', 'cp/user-groups', 'cp/user-groups/*'), 403);
        if ($request->is('cp/account')) {
            return redirect('/cp/utilities/account-security');
        }
        $response = $next($request);
        $response->headers->set('Cache-Control', 'private, no-store');
        $response->headers->set('X-Robots-Tag', 'noindex, nofollow');

        return $response;
    }
}
