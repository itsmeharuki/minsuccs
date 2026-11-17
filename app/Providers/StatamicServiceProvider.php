<?php

namespace App\Providers;

use App\Domain\Content\Data\FeaturedVideoData;
use App\Domain\Fines\FineReports;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CmsFineController;
use App\Http\Controllers\CmsStudentApprovalController;
use App\Http\Controllers\FineCsvController;
use App\Http\Middleware\RequireCmsAdministrator;
use App\Infrastructure\Content\Statamic\CmsAccount;
use App\Infrastructure\Content\Statamic\CmsUser;
use App\Infrastructure\Content\Statamic\CmsUserRepository;
use App\Infrastructure\Content\Statamic\EditorialImages;
use App\Infrastructure\Content\Statamic\EditorialLifecycle;
use App\Services\Administration\AdministrationQueries;
use Illuminate\Routing\Events\PreparingResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\ServiceProvider;
use Inertia\Response as InertiaResponse;
use Statamic\Auth\UserRepositoryManager;
use Statamic\Contracts\Assets\Asset as AssetContract;
use Statamic\Contracts\Assets\AssetContainer as AssetContainerContract;
use Statamic\Contracts\Assets\AssetFolder as AssetFolderContract;
use Statamic\Contracts\Auth\User;
use Statamic\Events\AssetUploaded;
use Statamic\Events\EntryDeleted;
use Statamic\Events\EntryDeleting;
use Statamic\Events\EntrySaved;
use Statamic\Events\EntrySaving;
use Statamic\Events\GlobalVariablesSaved;
use Statamic\Events\GlobalVariablesSaving;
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
        Validator::extend('facebook_video', fn ($attribute, $value) => FeaturedVideoData::fromUrl($value) !== null, 'Use a Facebook reel or video link starting with https://.');
        Gate::before(function ($user, string $ability, array $arguments): ?bool {
            if ($user->role !== 'admin') {
                return null;
            }
            $subject = $arguments[0] ?? null;
            if (($subject instanceof AssetContainerContract || $subject === AssetContainerContract::class) && in_array($ability, ['create', 'edit', 'update', 'delete'], true)) {
                return false;
            }
            if (($subject instanceof AssetFolderContract || $subject === AssetFolderContract::class) && in_array($ability, ['create', 'move', 'rename', 'delete'], true)) {
                return false;
            }
            if ($subject instanceof AssetContract && in_array($ability, ['move', 'rename'], true)) {
                return false;
            }

            return null;
        });
        Event::listen(PreparingResponse::class, function (PreparingResponse $event): void {
            if (! $event->response instanceof InertiaResponse || ! $event->request->user()?->active || $event->request->user()->role !== 'admin') {
                return;
            }
            if ($event->request->routeIs('statamic.cp.collections.show')) {
                // Keep native entry creation; hide configuration tools the workspace blocks.
                $event->response->with(['canEdit' => false, 'canEditBlueprints' => false, 'actions' => []]);
            }
            if ($event->request->routeIs('statamic.cp.collections.entries.create', 'statamic.cp.collections.entries.edit')) {
                $event->response->with('canEditBlueprint', false);
            }
            if ($event->request->routeIs('statamic.cp.globals.variables.edit')) {
                $event->response->with(['canConfigure' => false, 'canDelete' => false, 'canEditBlueprint' => false, 'itemActions' => []]);
            }
        });
        Statamic::externalStyle('/assets/css/cms-utilities.css');
        $workspaceStyles = public_path('assets/css/cms-workspace.css');
        // A first shared-hosting CLI boot precedes publishing the public files.
        Statamic::externalStyle('/assets/css/cms-workspace.css?v='.(is_file($workspaceStyles) ? filemtime($workspaceStyles) : '1'));
        Nav::extend(function ($nav) {
            foreach (['Top Level', 'Content', 'Fields', 'Tools', 'Settings', 'Users'] as $section) {
                $nav->remove($section);
            }
            $nav->topLevel('Overview')->route('utilities.college-overview')->icon('dashboard');
            foreach (config('ccs_cms.collections') as $handle => $details) {
                $nav->create($details['label'])->section('Website content')->route('collections.show', $handle)->icon('collections');
            }
            $nav->create('Website settings')->section('Website content')->route('globals.variables.edit', 'site')->icon('preferences');
            $nav->create('ITS officers')->section('Website content')->route('globals.variables.edit', 'its')->icon('users');
            foreach (config('ccs_cms.student_tools') as $handle => $details) {
                $nav->create($details['label'])->section('Student records')->route('utilities.'.$handle)->icon('users');
            }
            $nav->create('Account settings')->section('Account')->route('utilities.account-security')->icon('preferences');
            $nav->create('App & notifications')->section('Account')->url('/notifications')->icon('notifications');
        });
        $this->app->booted(fn () => $this->app['router']->prependMiddlewareToGroup('statamic.cp.authenticated', RequireCmsAdministrator::class));
        Utility::extend(function () {
            $links = fn () => ['administrationRoute' => fn ($name, $parameters = []) => cp_route($name, $parameters)];
            Utility::register('college_overview')->title('College overview')->description('Website content and student tools.')->view('cms.overview', fn () => [...app(AdministrationQueries::class)->studentCounts(), 'drafts' => Entry::query()->whereIn('collection', array_keys(config('ccs_cms.collections')))->where('published', false)->count(), 'recent' => Entry::query()->whereIn('collection', array_keys(config('ccs_cms.collections')))->orderBy('last_modified', 'desc')->limit(4)->get(), 'websiteCollections' => config('ccs_cms.collections'), 'studentTools' => config('ccs_cms.student_tools')]);
            Utility::register('student_directory')->title('Student directory')->description('Read-only institutional student records.')->view('administration.students', fn ($request) => [...app(AdministrationQueries::class)->students($request), ...$links()]);
            Utility::register('account_security')->title('Account settings')->description('Update your administrator password.')->view('administration.account', fn () => $links())->routes(fn ($router) => $router->put('password', [AuthController::class, 'password'])->middleware('throttle:5,1')->name('password'));
            Utility::register('student_approvals')->title('Student approvals')->description('Review email-verified student registrations.')->view('administration.approvals', fn ($request) => [...app(AdministrationQueries::class)->approvals($request), ...$links()])->routes(fn ($router) => $router->post('{id}/review', [CmsStudentApprovalController::class, 'update'])->whereNumber('id')->middleware('throttle:30,1')->name('review'));
            Utility::register('student_fines')->title('Student fines')->description('Record student fines and mark them paid or waived.')->view('administration.fines', fn ($request) => [...app(FineReports::class)->page($request), ...$links()])->routes(function ($router) {
                $router->get('export', FineCsvController::class)->name('export');
                $router->post('/', [CmsFineController::class, 'store'])->middleware('throttle:30,1')->name('store');
                $router->post('reset', [CmsFineController::class, 'reset'])->middleware('throttle:5,1,fine-reset:')->name('reset');
                $router->put('{id}', [CmsFineController::class, 'update'])->whereNumber('id')->middleware('throttle:30,1')->name('update');
            });
        });
        foreach ([EntrySaving::class => 'saving', EntrySaved::class => 'saved', EntryDeleting::class => 'deleting', EntryDeleted::class => 'deleted'] as $event => $method) {
            Event::listen($event, [EditorialLifecycle::class, $method]);
        }
        Event::listen(GlobalVariablesSaving::class, function (GlobalVariablesSaving $event): void {
            if ($event->variables->handle() === 'its') {
                if (auth()->check()) {
                    abort_unless(auth()->user()->active && auth()->user()->role === 'admin', 403);
                }
                $data = $event->variables->data()->all();
                Validator::make($data, [
                    'enabled' => 'required|boolean', 'sample' => 'required|boolean', 'heading' => 'required|string|max:180',
                    'officers' => 'nullable|array|max:100', 'officers.*.name' => 'required|string|max:120',
                    'officers.*.position' => 'required|string|max:100', 'officers.*.year' => 'nullable|string|max:40',
                    'officers.*.section' => 'nullable|string|max:40',
                    'officers.*.photo' => ['nullable', function ($attribute, $value, $fail) {
                        if (! app(EditorialImages::class)->find($value)) {
                            $fail('Select an uploaded website image.');
                        }
                    }],
                ])->validate();

                return;
            }
            if ($event->variables->handle() !== 'site') {
                return;
            }
            if (auth()->check()) {
                abort_unless(auth()->user()->active && auth()->user()->role === 'admin', 403);
            }
            $data = $event->variables->data()->all();
            $image = function ($attribute, $value, $fail): void {
                if (! app(EditorialImages::class)->find($value)) {
                    $fail('Select an uploaded website image.');
                }
            };
            Validator::make($data, collect(['school_logo', 'department_logo', 'campus_image', 'dean_photo', 'featured_video_thumbnail'])->mapWithKeys(fn ($field) => [$field => ['nullable', 'string', $image]])->all())->validate();
        });
        Event::listen(GlobalVariablesSaved::class, function (GlobalVariablesSaved $event): void {
            if (auth()->check() && in_array($event->variables->handle(), ['site', 'its'], true)) {
                DB::table('audit_logs')->insert(['actor_id' => auth()->id(), 'action' => 'website.settings_updated', 'subject_type' => 'statamic_global', 'subject_id' => null, 'metadata' => json_encode(['handle' => $event->variables->handle()]), 'created_at' => now()]);
            }
        });
        Event::listen(AssetUploaded::class, function (AssetUploaded $event): void {
            if (auth()->check() && $event->asset->containerHandle() === 'ccs_media') {
                DB::table('audit_logs')->insert(['actor_id' => auth()->id(), 'action' => 'media.uploaded', 'subject_type' => 'statamic_asset', 'subject_id' => null, 'metadata' => json_encode(['asset' => $event->asset->id()]), 'created_at' => now()]);
            }
        });
    }
}
