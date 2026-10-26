<?php

namespace App\Providers;

use App\Http\Controllers\AuthController;
use App\Http\Middleware\RequireCmsAdministrator;
use App\Infrastructure\Content\Statamic\CmsUser;
use App\Infrastructure\Content\Statamic\EditorialLifecycle;
use App\Services\Academics\CmsAdministration;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\ServiceProvider;
use Statamic\Contracts\Auth\User;
use Statamic\Events\EntryDeleted;
use Statamic\Events\EntryDeleting;
use Statamic\Events\EntrySaved;
use Statamic\Events\EntrySaving;
use Statamic\Facades\Utility;

class StatamicServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind(User::class, CmsUser::class);
    }

    public function boot(): void
    {
        $this->app->booted(fn () => $this->app['router']->prependMiddlewareToGroup('statamic.cp.authenticated', RequireCmsAdministrator::class));
        Utility::extend(function () {
            Utility::register('college_overview')->title('College overview')->description('College content and student directory.')->view('cms.overview', fn ($request) => app(CmsAdministration::class)->overview($request));
            Utility::register('student_directory')->title('Student directory')->description('Read-only institutional student records.')->view('cms.students', fn ($request) => app(CmsAdministration::class)->students($request));
            Utility::register('academic_audit_log')->title('Audit log')->description('Read-only administrative change history.')->view('cms.audits', fn ($request) => app(CmsAdministration::class)->audits($request));
            Utility::register('account_security')->title('Account settings')->description('Update your administrator password.')->view('cms.account')->routes(fn ($router) => $router->put('password', [AuthController::class, 'password'])->middleware('throttle:5,1')->name('password'));
        });
        foreach ([EntrySaving::class => 'saving', EntrySaved::class => 'saved', EntryDeleting::class => 'deleting', EntryDeleted::class => 'deleted'] as $event => $method) {
            Event::listen($event, [EditorialLifecycle::class, $method]);
        }
    }
}
