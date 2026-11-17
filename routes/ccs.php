<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\FineCsvController;
use App\Http\Controllers\FinesPortalController;
use App\Http\Controllers\Public\SiteController;
use App\Http\Controllers\PushController;
use App\Http\Controllers\Student\PortalController;
use App\Http\Controllers\StudentRegistrationController;
use App\Http\Controllers\SuperAdminController;
use App\Http\Middleware\ProtectRegistrationPrivacy;
use Illuminate\Support\Facades\Route;

Route::get('/pwa/sw.js', fn () => response()->file(public_path('assets/pwa/sw.js'), ['Content-Type' => 'application/javascript', 'Service-Worker-Allowed' => '/', 'Cache-Control' => 'no-cache']));
Route::middleware(['auth', 'throttle:30,1,push-device:'])->group(function () {
    Route::get('/notifications', [PushController::class, 'index']);
    Route::post('/notifications/subscription', [PushController::class, 'subscribe']);
    Route::delete('/notifications/subscription', [PushController::class, 'unsubscribe']);
    Route::post('/notifications', [PushController::class, 'store'])->middleware('throttle:5,1,push-send:');
    Route::post('/notifications/{id}/cancel', [PushController::class, 'cancel'])->whereNumber('id');
});

Route::get('/', [SiteController::class, 'home'])->name('home');
Route::get('/its-officers', [SiteController::class, 'officers'])->name('its-officers');
foreach (['about', 'contact', 'privacy', 'accessibility'] as $slug) {
    Route::get('/'.$slug, [SiteController::class, 'page'])->defaults('slug', $slug);
}
$kinds = 'programs|faculty|announcements|news|events|gallery|research-extension';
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
    // Retired portal module: do not return stored grade records.
    Route::get('/grades', fn () => abort(404));
    Route::get('/fines', [PortalController::class, 'fines']);
    Route::get('/profile', [PortalController::class, 'profile']);
    Route::put('/profile', [PortalController::class, 'updateProfile'])->middleware('throttle:10,1,profile-update:');
    Route::post('/profile/avatar', [PortalController::class, 'updateAvatar'])->middleware('throttle:10,1,avatar:');
    Route::delete('/profile/avatar', [PortalController::class, 'destroyAvatar'])->middleware('throttle:10,1,avatar:');
    Route::get('/settings', [PortalController::class, 'settings']);
    Route::get('/{kind}', [PortalController::class, 'content'])->where('kind', 'announcements|events');
    Route::get('/{kind}/{slug}', [PortalController::class, 'detail'])->where('kind', 'announcements|events');
});
// Legacy read links lead to the CMS. There are no legacy admin write endpoints.
Route::get('/admin/{path?}', fn () => redirect(auth()->user()->homePath()))->where('path', '.*')->middleware(['auth', 'role:admin']);

Route::middleware(['auth', 'role:super_admin'])->prefix('super-admin')->name('super-admin.')->group(function () {
    Route::get('/fines/export', FineCsvController::class)->name('fines.export');
    Route::get('/', fn () => redirect('/super-admin/dashboard'));
    foreach (['dashboard', 'students', 'approvals', 'fines', 'audit-log', 'accounts', 'settings'] as $section) {
        Route::get('/'.$section, [SuperAdminController::class, 'index'])->defaults('section', $section)->name($section);
    }
    Route::post('/approvals/{id}/review', [SuperAdminController::class, 'review'])->whereNumber('id')->middleware('throttle:30,1')->name('approvals.review');
    Route::post('/accounts', [SuperAdminController::class, 'createAccount'])->middleware('throttle:5,1')->name('accounts.store');
    Route::post('/fines', [SuperAdminController::class, 'saveFine'])->middleware('throttle:30,1')->name('fines.store');
    Route::put('/fines/{id}', [SuperAdminController::class, 'saveFine'])->whereNumber('id')->middleware('throttle:30,1')->name('fines.update');
    Route::put('/password', [AuthController::class, 'password'])->middleware('throttle:5,1')->name('password');
});

// Fines staff use Laravel without becoming CMS users or administrators.
Route::middleware(['auth', 'role:fines'])->prefix('fines')->name('fines.')->group(function () {
    Route::get('/export', FineCsvController::class)->name('export');
    Route::get('/', [FinesPortalController::class, 'index'])->name('index');
    Route::get('/history', [FinesPortalController::class, 'index'])->defaults('section', 'history')->name('history');
    Route::get('/settings', [FinesPortalController::class, 'index'])->defaults('section', 'settings')->name('settings');
    Route::post('/', [FinesPortalController::class, 'save'])->middleware('throttle:30,1')->name('store');
    Route::put('/{id}', [FinesPortalController::class, 'save'])->whereNumber('id')->middleware('throttle:30,1')->name('update');
    Route::put('/settings/password', [AuthController::class, 'password'])->middleware('throttle:5,1')->name('password');
});

// Native CP session expiry must return to the shared login.
Route::get('/cp/auth/login', fn () => redirect('/login'))->name('statamic.cp.login');
