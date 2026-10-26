<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\Public\SiteController;
use App\Http\Controllers\Student\PortalController;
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
});
Route::post('/logout', [AuthController::class, 'destroy'])->middleware('auth');
Route::put('/account/password', [AuthController::class, 'password'])->middleware(['auth', 'throttle:5,1']);
Route::middleware(['auth', 'role:student'])->prefix('student')->group(function () {
    Route::get('/dashboard', [PortalController::class, 'dashboard']);
    Route::get('/grades', [PortalController::class, 'grades']);
    Route::get('/profile', [PortalController::class, 'profile']);
    Route::get('/settings', [PortalController::class, 'settings']);
    Route::get('/{kind}', [PortalController::class, 'content'])->where('kind', 'announcements|events');
    Route::get('/{kind}/{slug}', [PortalController::class, 'detail'])->where('kind', 'announcements|events');
});
// Legacy read links lead to the CMS. There are no legacy admin write endpoints.
Route::get('/admin/{path?}', fn () => redirect('/cp'))->where('path', '.*')->middleware(['auth', 'role:admin']);
