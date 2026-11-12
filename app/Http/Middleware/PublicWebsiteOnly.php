<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class PublicWebsiteOnly
{
    public function handle(Request $request, Closure $next): Response
    {
        if (! config('ccs_content.public_only')) {
            return $next($request);
        }

        // Run before session/auth middleware: the public launch needs no database.
        $public = $request->is('/', 'up', 'pwa/sw.js', 'its-officers', 'about', 'contact', 'privacy', 'accessibility',
            'programs', 'programs/*', 'faculty', 'faculty/*', 'announcements', 'announcements/*',
            'news', 'news/*', 'events', 'events/*', 'gallery', 'gallery/*', 'research-extension', 'research-extension/*');
        if (in_array($request->method(), ['GET', 'HEAD'], true) && $public) {
            return $next($request);
        }

        if ($request->header('X-Inertia') && $request->isMethod('GET')) {
            return Inertia::location($request->url());
        }

        return response()->view('public-portal-unavailable', [], 503)
            ->header('Cache-Control', 'private, no-store')
            ->header('Retry-After', '3600');
    }
}
