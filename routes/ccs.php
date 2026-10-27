<?php

use App\Http\Controllers\Admin\ConsoleController;
use App\Http\Controllers\Admin\ContentController;
use App\Http\Controllers\Admin\FineController;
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
    Route::get('/fines', [PortalController::class, 'fines']);
    Route::get('/profile', [PortalController::class, 'profile']);
    Route::post('/profile/avatar', [PortalController::class, 'updateAvatar']);
    Route::delete('/profile/avatar', [PortalController::class, 'destroyAvatar']);
    Route::get('/settings', [PortalController::class, 'settings']);
    Route::get('/{kind}', [PortalController::class, 'content'])->where('kind', 'announcements|events');
    Route::get('/{kind}/{slug}', [PortalController::class, 'detail'])->where('kind', 'announcements|events');
});
Route::middleware(['auth', 'role:admin'])->prefix('admin')->group(function () {
    Route::get('/dashboard', [ConsoleController::class, 'dashboard']);
    Route::get('/students', [ConsoleController::class, 'students']);
    Route::get('/audit-logs', [ConsoleController::class, 'audits']);
    Route::get('/settings', [ConsoleController::class, 'settings']);
    Route::get('/fines', [FineController::class, 'index']);
    Route::get('/fines/create', [FineController::class, 'create']);
    Route::post('/fines', [FineController::class, 'store']);
    Route::get('/fines/{fine}/edit', [FineController::class, 'edit']);
    Route::put('/fines/{fine}', [FineController::class, 'update']);
    $editorial = 'pages|programs|faculty|announcements|news|events|gallery';
    Route::get('/{kind}', [ContentController::class, 'index'])->where('kind', $editorial);
    Route::get('/{kind}/create', [ContentController::class, 'create'])->where('kind', $editorial);
    Route::post('/{kind}', [ContentController::class, 'store'])->where('kind', $editorial);
    Route::get('/{kind}/{record}/edit', [ContentController::class, 'edit'])->where('kind', $editorial);
    Route::put('/{kind}/{record}',[ContentController::class, 'update'])->where('kind',$editorial);
});
// /cp is reserved for the separately approved Statamic milestone; no catch-all route.
