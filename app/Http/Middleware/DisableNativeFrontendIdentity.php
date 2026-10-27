<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class DisableNativeFrontendIdentity
{
    public function handle(Request $request, Closure $next)
    {
        // Disabling Statamic's frontend catch-all does not disable its action/auth routes.
        // Only application registration/login may create a student session.
        $prefix = trim(config('statamic.routes.action'), '/').'/auth';
        abort_if($request->is($prefix, $prefix.'/*'), 404);

        return $next($request);
    }
}
