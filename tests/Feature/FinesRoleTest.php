<?php

namespace Tests\Feature;

use App\Domain\Academics\Student;
use App\Domain\Fines\Fine;
use App\Models\User;
use Database\Seeders\StaffAccountSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Statamic\Facades\User as CmsUser;
use Tests\Concerns\IsolatesCmsFiles;
use Tests\TestCase;

class FinesRoleTest extends TestCase
{
    use IsolatesCmsFiles, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        $this->initializeCmsFiles();
    }

    protected function tearDown(): void
    {
        $this->removeCmsFiles();
        parent::tearDown();
    }

    private function officer(bool $active = true): User
    {
        return User::factory()->create(['role' => 'society_treasurer', 'active' => $active, 'password' => 'SecurePass123456']);
    }

    private function student(string $number): User
    {
        $user = User::factory()->create(['role' => 'student', 'active' => true]);
        Student::create(['user_id' => $user->id, 'student_number' => $number]);

        return $user;
    }

    private function payload(array $changes = []): array
    {
        return $changes + ['student_number' => 'SYN-FINES', 'violation' => 'Synthetic school charge', 'amount' => '42.50', 'issued_on' => now()->toDateString(), 'status' => 'unpaid', 'notes' => 'Internal staff note'];
    }

    public function test_fines_staff_login_uses_laravel_and_private_pages(): void
    {
        $officer = $this->officer();
        $this->post('/login', ['email' => $officer->email, 'password' => 'SecurePass123456'], ['X-Inertia' => 'true'])->assertStatus(409)->assertHeader('X-Inertia-Location', '/fines');
        $this->get('/login')->assertRedirect('/fines');
        $this->get('/fines')->assertOk()->assertSee('Society treasurer')->assertHeader('X-Robots-Tag', 'noindex, nofollow');
        $this->get('/fines/settings')->assertOk()->assertSee('Current password');
        $this->get('/fines', ['X-Inertia' => 'true'])->assertStatus(409);
        $this->get('/')->assertInertia(fn (Assert $page) => $page->where('auth.user.homePath', '/fines'));
        $this->assertFalse($officer->isAdministrator());
        $this->assertFalse($officer->isSuperAdministrator());
    }

    public function test_officer_records_one_shared_fine_visible_to_admin_super_admin_and_owner(): void
    {
        $owner = $this->student('SYN-FINES');
        $other = $this->student('SYN-OTHER');
        $officer = $this->officer();
        $this->actingAs($officer)->post('/fines', $this->payload())->assertRedirect('/fines');
        $fine = Fine::firstOrFail();
        $this->assertSame($officer->id, $fine->updated_by);
        $this->assertDatabaseHas('audit_logs', ['actor_id' => $officer->id, 'action' => 'fine.created', 'subject_id' => $fine->id]);
        $this->get('/fines?q=SYN-FINES&status=unpaid')->assertSee('Synthetic school charge')->assertSee('42.50');
        $this->actingAs(User::factory()->create(['role' => 'admin', 'active' => true]))->get('/cp/utilities/student-fines')->assertOk()->assertSee('Synthetic school charge');
        $this->actingAs(User::factory()->create(['role' => 'super_admin', 'active' => true]))->get('/super-admin/fines')->assertOk()->assertSee('Synthetic school charge');
        $this->actingAs($owner)->get('/student/fines')->assertInertia(fn (Assert $page) => $page->has('fines.data', 1)->where('fines.data.0.amount', fn ($amount) => (float) $amount === 42.5)->missing('fines.data.0.notes'));
        $this->actingAs($other)->get('/student/fines')->assertInertia(fn (Assert $page) => $page->has('fines.data', 0));
        $this->assertDatabaseCount('fines', 1);
    }

    public function test_officer_updates_settlement_with_audit_but_cannot_delete_fines(): void
    {
        $this->student('SYN-FINES');
        $officer = $this->officer();
        $this->actingAs($officer)->post('/fines', $this->payload())->assertRedirect();
        $fine = Fine::firstOrFail();
        $this->get('/fines?edit='.$fine->id)->assertSee('Edit fine');
        $this->put('/fines/'.$fine->id, $this->payload(['status' => 'paid', 'reference' => 'SYN-RECEIPT']))->assertRedirect('/fines');
        $this->assertSame('paid', $fine->fresh()->status);
        $this->assertNotNull($fine->fresh()->settled_on);
        $this->put('/fines/'.$fine->id, $this->payload(['status' => 'waived']))->assertRedirect();
        $this->put('/fines/'.$fine->id, $this->payload(['status' => 'unpaid']))->assertRedirect();
        $this->assertNull($fine->fresh()->settled_on);
        $this->assertNull($fine->fresh()->reference);
        $this->assertDatabaseHas('audit_logs', ['actor_id' => $officer->id, 'action' => 'fine.updated', 'subject_id' => $fine->id]);
        $this->delete('/fines/'.$fine->id)->assertStatus(405);
        $this->assertDatabaseCount('fines', 1);
    }

    public function test_fines_staff_cannot_enter_other_roles_or_escalate_using_stored_super_flag(): void
    {
        $officer = $this->officer();
        $officer->forceFill(['super' => true])->save();
        $this->actingAs($officer);
        foreach (['/cp', '/cp/utilities/student-fines', '/super-admin/dashboard', '/super-admin/students', '/super-admin/approvals', '/super-admin/audit-log', '/super-admin/accounts', '/student/grades', '/student/profile'] as $path) {
            $this->get($path)->assertForbidden();
        }
        $this->post('/super-admin/accounts', [])->assertForbidden();
        $this->post('/super-admin/approvals/1/review', ['decision' => 'approved'])->assertForbidden();
        $this->postJson('/cp/collections/news/entries/default', [])->assertForbidden();
        $this->assertNull(CmsUser::fromUser($officer));
        $this->assertNull(CmsUser::find($officer->id));
        $this->assertSame(0, CmsUser::count());
    }

    public function test_portal_rejects_guests_other_roles_and_inactive_fines_staff(): void
    {
        $this->get('/fines')->assertRedirect('/login');
        foreach (['student', 'admin', 'super_admin'] as $role) {
            $this->actingAs(User::factory()->create(['role' => $role, 'active' => true]));
            $this->get('/fines')->assertForbidden();
            $this->post('/fines', $this->payload())->assertForbidden();
        }
        $this->actingAs($this->officer(false))->get('/fines')->assertForbidden();
        $this->post('/fines', $this->payload())->assertForbidden();
        $this->assertDatabaseCount('fines', 0);
    }

    public function test_fines_staff_can_change_only_own_password(): void
    {
        $officer = $this->officer();
        $this->actingAs($officer)->from('/fines/settings')->put('/fines/settings/password', ['current_password' => 'SecurePass123456', 'password' => 'ChangedPass123456', 'password_confirmation' => 'ChangedPass123456'])->assertRedirect('/fines/settings');
        $this->assertTrue(Hash::check('ChangedPass123456', $officer->fresh()->password));
        $this->assertSame('society_treasurer', $officer->fresh()->role);
    }

    public function test_super_admin_can_provision_fines_staff_without_adding_cms_users(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'super_admin', 'active' => true]));
        $this->post('/super-admin/accounts', ['name' => 'Synthetic fines staff', 'email' => 'fines@example.test', 'role' => 'society_treasurer', 'password' => 'SecurePass123456', 'password_confirmation' => 'SecurePass123456'])->assertRedirect('/super-admin/accounts');
        $this->assertDatabaseHas('users', ['role' => 'society_treasurer', 'email' => 'fines@example.test']);
        $this->get('/super-admin/accounts')->assertSee('Synthetic fines staff')->assertSee('Society treasurer');
        $this->assertDatabaseHas('audit_logs', ['action' => 'staff.created']);
        $this->assertSame(0, CmsUser::count());
    }

    public function test_fines_seed_is_repeatable_without_resetting_credentials(): void
    {
        config(['staff_accounts.admin' => ['email' => null, 'password' => null], 'staff_accounts.super_admin' => ['email' => null, 'password' => null], 'staff_accounts.society_treasurer' => ['name' => 'Synthetic fines', 'email' => 'seed-fines@example.test', 'password' => 'SecurePass123456']]);
        $this->seed(StaffAccountSeeder::class);
        config(['staff_accounts.society_treasurer.password' => 'DifferentPass123456']);
        $this->seed(StaffAccountSeeder::class);
        $this->assertDatabaseCount('users', 1);
        $this->assertTrue(Hash::check('SecurePass123456', User::where('role', 'society_treasurer')->first()->password));
    }

    public function test_empty_html_reason_and_non_string_fields_are_rejected_without_server_errors(): void
    {
        $this->student('SYN-FINES');
        $this->actingAs($this->officer());
        $this->post('/fines', $this->payload(['violation' => '<b> </b>']))->assertSessionHasErrors('violation');
        $this->postJson('/fines', $this->payload(['student_number' => ['SYN-FINES'], 'violation' => ['invalid']]))->assertUnprocessable()->assertJsonValidationErrors(['student_number', 'violation']);
        $this->assertDatabaseCount('fines', 0);
        $this->assertDatabaseMissing('audit_logs', ['action' => 'fine.created']);
    }
}
