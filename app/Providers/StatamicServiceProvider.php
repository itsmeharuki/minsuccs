<?php

namespace App\Providers;

use App\Domain\Fines\FineReports;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CmsFineController;
use App\Http\Controllers\CmsStudentApprovalController;
use App\Http\Middleware\RequireCmsAdministrator;
use App\Infrastructure\Content\Statamic\CmsAccount;
use App\Infrastructure\Content\Statamic\CmsUser;
use App\Infrastructure\Content\Statamic\CmsUserRepository;
use App\Infrastructure\Content\Statamic\EditorialLifecycle;
use App\Services\Administration\AdministrationQueries;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\ServiceProvider;
use Statamic\Auth\UserRepositoryManager;
use Statamic\Contracts\Auth\User;
use Statamic\Events\EntryDeleted;
use Statamic\Events\EntryDeleting;
use Statamic\Events\EntrySaved;
use Statamic\Events\EntrySaving;
use Statamic\Facades\CP\Nav;
use Statamic\Facades\Entry;
use Statamic\Facades\Utility;

class StatamicServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind(User::class, CmsUser::class);
        $this->app->resolving(UserRepositoryManager::class, function (UserRepositoryManager $manager) {
            $manager->extend('ccs', fn () => new CmsUserRepository(['model' => CmsAccount::class]));
        });
    }

    public function boot(): void
    {
        Nav::extend(fn ($nav) => $nav->remove('Users'));
        $this->app->booted(fn () => $this->app['router']->prependMiddlewareToGroup('statamic.cp.authenticated', RequireCmsAdministrator::class));
        Utility::extend(function () {
            $links = fn () => ['administrationRoute' => fn ($name, $parameters = []) => cp_route($name, $parameters)];
            Utility::register('college_overview')->title('College overview')->description('College content and student directory.')->view('cms.overview', fn ($request) => [...app(AdministrationQueries::class)->overview($request), 'entries' => Entry::query()->count(), 'drafts' => Entry::query()->where('published', false)->count(), 'recent' => Entry::query()->orderBy('last_modified', 'desc')->limit(6)->get()]);
            Utility::register('student_directory')->title('Student directory')->description('Read-only institutional student records.')->view('administration.students', fn ($request) => [...app(AdministrationQueries::class)->students($request), ...$links()]);
            Utility::register('account_security')->title('Account settings')->description('Update your administrator password.')->view('administration.account', fn () => $links())->routes(fn ($router) => $router->put('password', [AuthController::class, 'password'])->middleware('throttle:5,1')->name('password'));
            Utility::register('student_approvals')->title('Student approvals')->description('Review email-verified student registrations.')->view('administration.approvals', fn ($request) => [...app(AdministrationQueries::class)->approvals($request), ...$links()])->routes(fn ($router) => $router->post('{id}/review', [CmsStudentApprovalController::class, 'update'])->whereNumber('id')->middleware('throttle:30,1')->name('review'));
            Utility::register('student_fines')->title('Student fines')->description('Record student fines and mark them paid or waived.')->view('administration.fines', fn ($request) => [...app(FineReports::class)->page($request), ...$links()])->routes(function ($router) {
                $router->post('/', [CmsFineController::class, 'store'])->middleware('throttle:30,1')->name('store');
                $router->put('{id}', [CmsFineController::class, 'update'])->whereNumber('id')->middleware('throttle:30,1')->name('update');
            });
        });
        foreach ([EntrySaving::class => 'saving', EntrySaved::class => 'saved', EntryDeleting::class => 'deleting', EntryDeleted::class => 'deleted'] as $event => $method) {
            Event::listen($event, [EditorialLifecycle::class, $method]);
        }
    }
}
