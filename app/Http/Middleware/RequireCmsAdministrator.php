<?php

namespace App\Http\Middleware;

use App\Infrastructure\Content\Statamic\EditorialImages;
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
        if ($request->is('cp/globals/its/variables') && $request->isMethod('PATCH')) {
            // Validate asset IDs before Statamic processes nested assets fields.
            $request->validate([
                'officers' => 'nullable|array|max:100',
                'officers.*.photo' => 'nullable|array|max:1',
                'officers.*.photo.*' => ['string', function ($attribute, $value, $fail) {
                    if (! is_string($value) || ! str_starts_with($value, 'ccs_media::') || ! app(EditorialImages::class)->find(substr($value, strlen('ccs_media::')))) {
                        $fail('Select an uploaded website image.');
                    }
                }],
            ]);
        }
        if ($request->is('cp/globals/site/variables') && $request->isMethod('PATCH')) {
            $request->validate([
                'featured_video_thumbnail' => 'nullable|array|max:1',
                'featured_video_thumbnail.*' => ['string', function ($attribute, $value, $fail) {
                    if (! is_string($value) || ! str_starts_with($value, 'ccs_media::') || ! app(EditorialImages::class)->find(substr($value, strlen('ccs_media::')))) {
                        $fail('Select an uploaded website image.');
                    }
                }],
            ]);
        }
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
        if (($request->is('cp/globals/site', 'cp/globals/its') && $request->isMethod('GET')) || ($request->is('cp/globals/site/variables', 'cp/globals/its/variables') && $request->isMethod('PATCH'))) {
            return false;
        }
        if ($this->isEditorialMediaRequest($request)) {
            return false;
        }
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

    private function isEditorialMediaRequest(Request $request): bool
    {
        $referenceAllowed = fn ($id) => is_string($id) && str_starts_with($id, 'ccs_media::') && ! str_contains($id, '..') && ! str_contains($id, '\\');
        if ($request->is('cp/assets-fieldtype')) {
            $request->validate(['assets' => 'sometimes|array|max:100']);
            abort_unless(collect($request->input('assets', []))->every($referenceAllowed), 403);

            return true;
        }
        if ($request->routeIs('statamic.cp.assets.store')) {
            abort_unless($request->input('container') === 'ccs_media', 403);

            return true;
        }
        if ($request->routeIs('statamic.cp.assets.show', 'statamic.cp.assets.update', 'statamic.cp.assets.crop', 'statamic.cp.assets.download', 'statamic.cp.assets.thumbnails.show')) {
            abort_unless($referenceAllowed(base64_decode((string) $request->route('encoded_asset'), true)), 403);

            return true;
        }
        if ($request->is('cp/assets/browse/folders/*', 'cp/assets/browse/search/*') && $request->isMethod('GET')) {
            abort_unless($request->segment(5) === 'ccs_media', 403);

            return true;
        }
        if ($request->routeIs('statamic.cp.assets.actions.*')) {
            $request->validate(['selections' => 'required|array|max:100']);
            abort_unless(collect($request->input('selections'))->every($referenceAllowed), 403);

            return true;
        }

        return false;
    }
}
