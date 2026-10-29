<?php

namespace App\Http\Middleware;

use App\Domain\Content\Contracts\SiteContentReader;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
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
        if ($request->is('cp', 'cp/*')) {
            return $next($request);
        }
        // Native CP props must not survive a transition to an application page.
        Inertia::flushShared();

        return parent::handle($request, $next);
    }

    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'site' => fn () => app(SiteContentReader::class)->read(),
            'auth' => [
                'user' => $user ? [
                    ...$user->only('name', 'email', 'role'),
                    'homePath' => $user->homePath(),
                    'avatar' => $user->avatar ? Storage::disk('public')->url($user->avatar) : null,
                ] : null,
            ],
            'flash' => ['success' => fn () => $request->session()->get('success')],
            'campusBackground' => fn () => app(SiteContentReader::class)->read()->branding['campusImage']?->url ?? '',
        ];
    }
}
