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
use Statamic\Statamic;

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
        Statamic::externalStyle('/assets/css/cms-utilities.css');
        Statamic::externalStyle('/assets/css/cms-workspace.css?v='.filemtime(public_path('assets/css/cms-workspace.css')));
        Nav::extend(function ($nav) {
            foreach (['Top Level', 'Content', 'Fields', 'Tools', 'Settings', 'Users'] as $section) {
                $nav->remove($section);
            }
            $nav->topLevel('Overview')->route('utilities.college-overview')->icon('dashboard');
            foreach (config('ccs_cms.collections') as $handle => $details) {
                $nav->create($details['label'])->section('Website content')->route('collections.show', $handle)->icon('collections');
            }
            foreach (config('ccs_cms.student_tools') as $handle => $details) {
                $nav->create($details['label'])->section('Student records')->route('utilities.'.$handle)->icon('users');
            }
            $nav->create('Account settings')->section('Account')->route('utilities.account-security')->icon('preferences');
        });
        $this->app->booted(fn () => $this->app['router']->prependMiddlewareToGroup('statamic.cp.authenticated', RequireCmsAdministrator::class));
        Utility::extend(function () {
            $links = fn () => ['administrationRoute' => fn ($name, $parameters = []) => cp_route($name, $parameters)];
            Utility::register('college_overview')->title('College overview')->description('Website content and student tools.')->view('cms.overview', fn () => [...app(AdministrationQueries::class)->studentCounts(), 'drafts' => Entry::query()->whereIn('collection', array_keys(config('ccs_cms.collections')))->where('published', false)->count(), 'recent' => Entry::query()->whereIn('collection', array_keys(config('ccs_cms.collections')))->orderBy('last_modified', 'desc')->limit(4)->get(), 'websiteCollections' => config('ccs_cms.collections'), 'studentTools' => config('ccs_cms.student_tools')]);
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
