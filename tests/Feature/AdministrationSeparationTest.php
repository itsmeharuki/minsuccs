<?php

namespace Tests\Feature;

use App\Infrastructure\Content\Statamic\CmsUserRepository;
use App\Models\User;
use Database\Seeders\StaffAccountSeeder;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Http\Middleware\PreventRequestForgery;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Inertia\Testing\AssertableInertia as Assert;
use Statamic\Facades\User as CmsUser;
use Tests\Concerns\IsolatesCmsFiles;
use Tests\TestCase;

class AdministrationSeparationTest extends TestCase
{
    use IsolatesCmsFiles, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config(['statamic.editions.pro' => false]);
        // Staff bootstrap tests must not inherit a developer's private accounts.
        foreach (['admin', 'super_admin', 'society_treasurer', 'homeroom_treasurer'] as $role) {
            config(['staff_accounts.'.$role => ['name' => 'Synthetic staff', 'email' => null, 'password' => null]]);
        }
        $this->withoutVite();
        $this->initializeCmsFiles();
    }

    protected function tearDown(): void
    {
        $this->removeCmsFiles();
        parent::tearDown();
    }

    public function test_staff_and_audit_search_are_filtered_paginated_and_role_guarded(): void
    {
        $super = User::factory()->create(['role' => 'super_admin', 'active' => true]);
        $staff = User::factory()->create(['role' => 'society_treasurer', 'active' => true, 'name' => 'Needle treasurer']);
        User::factory()->create(['role' => 'student', 'active' => true, 'name' => 'Needle student']);
        DB::table('audit_logs')->insert([
            ['action' => 'needle.changed', 'actor_id' => $super->id, 'subject_type' => 'fine', 'subject_id' => 1, 'created_at' => now()],
            ['action' => 'other.changed', 'actor_id' => $super->id, 'subject_type' => 'fine', 'subject_id' => 2, 'created_at' => now()],
        ]);
        $this->actingAs($super)->get('/super-admin/accounts?q=Needle')->assertOk()->assertViewHas('administrators', fn ($rows) => $rows->total() === 1 && $rows->first()->id === $staff->id);
        $this->get('/super-admin/accounts?q=society%20treasurer')->assertOk()->assertViewHas('administrators', fn ($rows) => $rows->total() === 1);
        $this->get('/super-admin/audit-log?q=needle')->assertOk()->assertViewHas('audits', fn ($rows) => $rows->total() === 1 && $rows->first()->action === 'needle.changed');
        foreach (['accounts', 'audit-log'] as $page) {
            $this->get('/super-admin/'.$page.'?q='.str_repeat('x', 121))->assertSessionHasErrors('q');
            $this->actingAs($staff)->get('/super-admin/'.$page.'?q=Needle')->assertForbidden();
            $this->actingAs($super);
        }
    }

    public function test_only_admin_is_a_cms_identity_and_core_keeps_its_native_user_limit(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'active' => true]);
        $super = User::factory()->create(['role' => 'super_admin', 'active' => true]);
        $fines = User::factory()->create(['role' => 'society_treasurer', 'active' => true]);
        $students = User::factory()->count(3)->create(['role' => 'student', 'active' => true]);
        $this->assertInstanceOf(CmsUserRepository::class, CmsUser::getFacadeRoot());
        $this->assertSame(1, CmsUser::count());
        $this->assertCount(1, CmsUser::all());
        $this->assertSame($admin->id, CmsUser::find($admin->id)->model()->id);
        foreach ([$super, $fines, ...$students] as $user) {
            $this->assertNull(CmsUser::find($user->id));
            $this->assertNull(CmsUser::findByEmail($user->email));
            $this->assertNull(CmsUser::fromUser($user));
        }
        $this->assertTrue(CmsUser::fromUser($admin)->isSuper());
        $this->assertFalse($admin->isSuperAdministrator());
        $this->actingAs($admin)->get('/cp/utilities/college-overview')->assertOk();
    }

    public function test_staff_login_lands_on_separate_applications(): void
    {
        foreach (['admin' => '/cp', 'super_admin' => '/super-admin/dashboard'] as $role => $path) {
            $user = User::factory()->create(['role' => $role, 'active' => true, 'password' => 'SecurePass123456']);
            $this->post('/login', ['email' => $user->email, 'password' => 'SecurePass123456'], ['X-Inertia' => 'true'])
                ->assertStatus(409)->assertHeader('X-Inertia-Location', $path);
            $this->get('/login')->assertRedirect($path);
            $this->get('/')->assertInertia(fn (Assert $page) => $page->where('auth.user.homePath', $path));
            $this->post('/logout');
        }
    }

    public function test_local_login_diagnostics_exclude_credentials_and_distinguish_rejection_reasons(): void
    {
        $this->withoutMiddleware(PreventRequestForgery::class);
        $this->app['env'] = 'local';
        $this->get('/login')->assertInertia(fn (Assert $page) => $page->where('developmentSetup', 'Native'));
        $account = User::factory()->create(['role' => 'admin', 'active' => true, 'password' => 'SecurePass123456']);
        Log::spy();
        $this->post('/login', ['email' => $account->email, 'password' => 'WrongPassword123456'])->assertSessionHasErrors('email');
        $account->forceFill(['active' => false])->save();
        $this->post('/login', ['email' => $account->email, 'password' => 'SecurePass123456'])->assertSessionHasErrors('email');
        $this->post('/login', ['email' => 'missing@example.test', 'password' => 'SecurePass123456'])->assertSessionHasErrors('email');
        foreach (['password_mismatch', 'account_not_allowed', 'account_not_found'] as $reason) {
            Log::shouldHaveReceived('warning')->with('Local sign-in rejected', [
                'server' => Request::create(url('/login'))->getHttpHost(), 'database_driver' => config('database.default'), 'reason' => $reason,
            ])->once();
        }
        $this->assertGuest();
    }

    public function test_production_login_has_no_development_label_or_diagnostic_log(): void
    {
        $this->withoutMiddleware(PreventRequestForgery::class);
        $this->app['env'] = 'production';
        $this->get('/login')->assertInertia(fn (Assert $page) => $page->where('developmentSetup', null));
        Log::spy();
        $this->post('/login', ['email' => 'missing@example.test', 'password' => 'SecurePass123456'])->assertSessionHasErrors('email');
        Log::shouldNotHaveReceived('warning');
    }

    public function test_super_admin_uses_laravel_tools_and_never_enters_cms(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'super_admin', 'active' => true]));
        foreach (['dashboard', 'students', 'approvals', 'fines', 'audit-log', 'accounts', 'settings'] as $page) {
            $response = $this->get('/super-admin/'.$page)->assertOk()->assertHeader('X-Robots-Tag', 'noindex, nofollow');
            $this->assertStringContainsString('no-store', $response->headers->get('Cache-Control'));
        }
        foreach (['/cp', '/cp/utilities/college-overview', '/cp/collections/news/entries'] as $path) {
            $this->get($path)->assertForbidden();
        }
        $this->postJson('/cp/collections/news/entries/default', [])->assertForbidden();
        $this->get('/admin/dashboard')->assertRedirect('/super-admin/dashboard');
    }

    public function test_cms_admin_cannot_enter_laravel_super_admin_or_create_native_cms_users(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'admin', 'active' => true]));
        foreach (['dashboard', 'students', 'approvals', 'fines', 'audit-log', 'accounts', 'settings'] as $page) {
            $this->get('/super-admin/'.$page)->assertForbidden();
        }
        $this->post('/super-admin/accounts', [])->assertForbidden();
        $this->post('/cp/users', [])->assertForbidden();
        $this->get('/cp/users/create')->assertForbidden();
        $this->get('/cp/roles')->assertForbidden();
        $this->assertDatabaseCount('users', 1);
    }

    public function test_guest_student_and_inactive_staff_cannot_access_super_admin_pages(): void
    {
        $this->get('/super-admin/dashboard')->assertRedirect('/login');
        foreach ([['student', true], ['admin', true], ['super_admin', false]] as [$role, $active]) {
            $this->actingAs(User::factory()->create(compact('role', 'active')));
            $this->get('/super-admin/dashboard')->assertForbidden();
            $this->post('/super-admin/accounts', [])->assertForbidden();
        }
    }

    public function test_super_admin_provisions_one_cms_admin_and_laravel_staff_with_audits(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'super_admin', 'active' => true]));
        foreach (['admin', 'super_admin'] as $role) {
            $this->post('/super-admin/accounts', ['name' => 'Synthetic staff', 'email' => $role.'@example.test', 'role' => $role, 'password' => 'SecurePass123456', 'password_confirmation' => 'SecurePass123456'])->assertRedirect('/super-admin/accounts');
        }
        $this->post('/super-admin/accounts', ['name' => 'Extra CMS staff', 'email' => 'extra@example.test', 'role' => 'admin', 'password' => 'SecurePass123456', 'password_confirmation' => 'SecurePass123456'])->assertSessionHasErrors('role');
        $this->assertDatabaseMissing('users', ['email' => 'extra@example.test']);
        $this->assertSame(1, CmsUser::count());
        $this->assertDatabaseHas('audit_logs', ['action' => 'administrator.created']);
    }

    public function test_database_also_prevents_a_second_cms_admin(): void
    {
        User::factory()->create(['role' => 'admin', 'active' => false]);
        $this->expectException(QueryException::class);
        User::factory()->create(['role' => 'admin', 'active' => true]);
    }

    public function test_staff_seed_is_idempotent_and_never_resets_passwords(): void
    {
        config(['staff_accounts.admin' => ['name' => 'Synthetic CMS', 'email' => 'cms@example.test', 'password' => 'SecurePass123456'], 'staff_accounts.super_admin' => ['name' => 'Synthetic Laravel', 'email' => 'super@example.test', 'password' => 'SecurePass123456']]);
        $this->seed(StaffAccountSeeder::class);
        config(['staff_accounts.admin.password' => 'ChangedPass123456']);
        $this->seed(StaffAccountSeeder::class);
        $this->assertDatabaseCount('users', 2);
        $this->assertTrue(Hash::check('SecurePass123456', User::where('role', 'admin')->first()->password));
        $this->assertSame(1, CmsUser::count());
    }

    public function test_unconfigured_seed_does_not_create_default_accounts(): void
    {
        config(['staff_accounts.admin' => ['email' => null, 'password' => null], 'staff_accounts.super_admin' => ['email' => null, 'password' => null]]);
        $this->seed(StaffAccountSeeder::class);
        $this->assertDatabaseCount('users', 0);
    }
}
