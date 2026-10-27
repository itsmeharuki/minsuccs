<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\Public\SiteController;
use App\Http\Controllers\Student\PortalController;
use App\Http\Controllers\StudentRegistrationController;
use App\Http\Middleware\ProtectRegistrationPrivacy;
use Illuminate\Support\Facades\Route;

Route::get('/', [SiteController::class, 'home'])->name('home');
foreach (['about', 'contact', 'privacy', 'accessibility'] as $slug) {
    Route::get('/'.$slug, [SiteController::class, 'page'])->defaults('slug', $slug);
}
$kinds = 'programs|faculty|announcements|news|events|gallery';
Route::get('/{kind}', [SiteController::class, 'listing'])->where('kind', $kinds);
Route::get('/{kind}/{slug}', [SiteController::class, 'detail'])->where('kind', $kinds);
Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'create'])->name('login');
    Route::post('/login', [AuthController::class, 'store'])->middleware('throttle:10,1');
    Route::middleware(ProtectRegistrationPrivacy::class)->group(function () {
        Route::get('/register', [StudentRegistrationController::class, 'create'])->name('register');
        Route::post('/register', [StudentRegistrationController::class, 'store'])->middleware('throttle:5,15,registration-start:');
        Route::get('/register/verify', [StudentRegistrationController::class, 'status']);
        Route::post('/register/verify', [StudentRegistrationController::class, 'verify'])->middleware('throttle:10,1,registration-verify:');
        Route::post('/register/resend', [StudentRegistrationController::class, 'resend'])->middleware('throttle:3,1,registration-resend:');
    });
});
Route::post('/logout', [AuthController::class, 'destroy'])->middleware('auth');
Route::put('/account/password', [AuthController::class, 'password'])->middleware(['auth', 'throttle:5,1']);
Route::middleware(['auth', 'role:student'])->prefix('student')->group(function () {
    Route::get('/dashboard', [PortalController::class, 'dashboard']);
    Route::get('/grades', [PortalController::class, 'grades']);
    Route::get('/fines', [PortalController::class, 'fines']);
    Route::get('/profile', [PortalController::class, 'profile']);
    Route::post('/profile/avatar', [PortalController::class, 'updateAvatar']);
    Route::delete('/profile/avatar', [PortalController::class, 'destroyAvatar']);
    Route::get('/settings', [PortalController::class, 'settings']);
    Route::get('/{kind}', [PortalController::class, 'content'])->where('kind', 'announcements|events');
    Route::get('/{kind}/{slug}', [PortalController::class, 'detail'])->where('kind', 'announcements|events');
});
// Legacy read links lead to the CMS. There are no legacy admin write endpoints.
Route::get('/admin/{path?}', fn () => redirect('/cp'))->where('path', '.*')->middleware(['auth', 'role:admin']);

// Native CP session expiry must return to the shared login.
Route::get('/cp/auth/login', fn () => redirect('/login'))->name('statamic.cp.login');
