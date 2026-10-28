<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Inertia\Inertia;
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
        if ($this->isUnusedSection($request)) {
            abort_unless($request->isMethod('GET') || $request->isMethod('HEAD'), 403);
            $request->session()->flash('info', 'Use the website content and student tools in this workspace.');
            $response = $request->header('X-Inertia')
                ? Inertia::location(url('/cp/utilities/college-overview'))
                : redirect('/cp/utilities/college-overview');
            $response->headers->set('Cache-Control', 'private, no-store');

            return $response;
        }
        $response = $next($request);
        $response->headers->set('Cache-Control', 'private, no-store');
        $response->headers->set('X-Robots-Tag', 'noindex, nofollow');

        return $response;
    }

    private function isUnusedSection(Request $request): bool
    {
        // Preserve native publish-form metadata without exposing schema editors.
        if ($request->is('cp/fields/field-meta', 'cp/updater/count')) {
            return false;
        }
        if ($request->routeIs('statamic.cp.collections.create', 'statamic.cp.collections.store', 'statamic.cp.collections.edit', 'statamic.cp.collections.update', 'statamic.cp.collections.destroy', 'statamic.cp.collections.actions.*', 'statamic.cp.collections.scaffold*')) {
            return true;
        }
        if ($request->is('cp/dashboard', 'cp/utilities', 'cp/navigation', 'cp/navigation/*', 'cp/taxonomies', 'cp/taxonomies/*', 'cp/assets', 'cp/assets/*', 'cp/asset-containers', 'cp/asset-containers/*', 'cp/globals', 'cp/globals/*', 'cp/fields', 'cp/fields/*', 'cp/forms', 'cp/forms/*', 'cp/updater', 'cp/updater/*', 'cp/addons', 'cp/addons/*', 'cp/sites', 'cp/sites/*', 'cp/preferences/nav', 'cp/preferences/nav/*')) {
            return true;
        }
        if ($request->is('cp/utilities/*')) {
            return ! in_array($request->segment(3), ['college-overview', 'account-security', 'licensing', ...array_keys(config('ccs_cms.student_tools'))], true);
        }

        return false;
    }
}
