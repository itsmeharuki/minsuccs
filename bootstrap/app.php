<?php

use App\Http\Middleware\DisableNativeFrontendIdentity;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\PublicWebsiteOnly;
use App\Http\Middleware\RequireRole;
use App\Http\Middleware\SecurityHeaders;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Session\Middleware\AuthenticateSession;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->prepend([SecurityHeaders::class, PublicWebsiteOnly::class]);
        $middleware->web(append: [AuthenticateSession::class, DisableNativeFrontendIdentity::class, HandleInertiaRequests::class]);
        $middleware->alias(['role' => RequireRole::class]);
        $middleware->redirectUsersTo(fn (Request $request) => $request->user()->homePath());
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->dontFlash(['code']);
        $exceptions->respond(function (Response $response) {
            if (request()->is('cp', 'cp/*')) {
                return app(SecurityHeaders::class)->apply($response, request());
            }
            if (in_array($response->getStatusCode(), [403, 404], true) && ! request()->expectsJson()) {
                $response = Inertia::render('Error', ['status' => $response->getStatusCode()])->toResponse(request())->setStatusCode($response->getStatusCode());
                $response->headers->set('Cache-Control', 'private, no-store');
                $response->headers->set('X-Robots-Tag', 'noindex, nofollow');
            }

            return app(SecurityHeaders::class)->apply($response, request());
        });
    })->create();
