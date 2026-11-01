<?php

namespace Tests\Feature;

use App\Mail\StudentVerificationCode;
use App\Models\StudentRegistration;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Concerns\IsolatesCmsFiles;
use Tests\TestCase;

class StudentRegistrationTest extends TestCase
{
    use IsolatesCmsFiles, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        $this->initializeCmsFiles();
        Mail::fake();
    }

    protected function tearDown(): void
    {
        $this->removeCmsFiles();
        parent::tearDown();
    }

    private function data(array $changes = []): array
    {
        return [...['student_number' => 'QA-2026-001', 'first_name' => 'Ana', 'last_name' => 'Dela Cruz', 'middle_name' => 'Maria', 'email' => 'ana@minsu.edu.ph', 'year_level' => 2, 'section' => 'BSIT-2A', 'password' => 'SecurePass123456', 'password_confirmation' => 'SecurePass123456'], ...$changes];
    }

    private function begin(array $changes = []): array
    {
        $this->post('/register', $this->data($changes))->assertRedirect('/register/verify');
        $row = StudentRegistration::latest('created_at')->get()->first(fn ($r) => $r->id === session('registration_id'));
        $code = Mail::sent(StudentVerificationCode::class)->last()->code;

        return [$row, $code];
    }

    private function verified(array $changes = []): User
    {
        [, $code] = $this->begin($changes);
        $this->post('/register/verify', ['code' => $code])->assertRedirect('/register/verify');

        return User::where('email', $changes['email'] ?? 'ana@minsu.edu.ph')->firstOrFail();
    }

    public function test_registration_rejects_other_domains_before_sending_otp(): void
    {
        foreach (['ana@gmail.com', 'ana@yahoo.com', 'ana@students.minsu.edu.ph', 'ana@minsu.edu.ph.evil.test', 'ana@notminsu.edu.ph'] as $email) {
            $this->post('/register', $this->data(['email' => $email]))
                ->assertSessionHasErrors(['email' => 'Use your @minsu.edu.ph email address.']);
        }

        Mail::assertNothingSent();
        $this->assertDatabaseCount('student_registrations', 0);
        $this->assertDatabaseCount('users', 0);
        $this->assertDatabaseCount('students', 0);
    }

    public function test_school_email_is_normalized_before_otp_delivery(): void
    {
        [$draft] = $this->begin(['email' => '  Ana@MinSU.EDU.PH  ']);

        $this->assertSame('ana@minsu.edu.ph', $draft->payload['email']);
        Mail::assertSent(StudentVerificationCode::class, fn ($mail) => $mail->hasTo('ana@minsu.edu.ph'));
    }

    public function test_legacy_non_school_draft_cannot_resend_or_finish_registration(): void
    {
        [$draft, $code] = $this->begin();
        $draft->update(['payload' => [...$draft->payload, 'email' => 'legacy@gmail.com']]);
        $this->travel(61)->seconds();

        $this->post('/register/resend')->assertSessionHasErrors('email');
        $this->post('/register/verify', ['code' => $code])->assertSessionHasErrors('code');

        Mail::assertSent(StudentVerificationCode::class, 1);
        $this->assertDatabaseCount('users', 0);
        $this->assertDatabaseCount('students', 0);
        $this->assertNull($draft->fresh()->verified_at);
        $this->assertGuest();
    }

    public function test_registration_rejects_years_outside_first_through_fourth(): void
    {
        foreach ([0, 5, 6] as $year) {
            $this->post('/register', $this->data(['year_level' => $year]))->assertSessionHasErrors('year_level');
        }
        Mail::assertNothingSent();
        $this->assertDatabaseCount('student_registrations', 0);
    }

    public function test_registration_form_and_challenge_are_private_and_guest_only(): void
    {
        $r = $this->get('/register')->assertOk()->assertInertia(fn (Assert $p) => $p->component('auth/Register'));
        $this->assertStringContainsString('no-store', $r->headers->get('Cache-Control'));
        $this->get('/register/verify')->assertNotFound();
        $this->actingAs(User::factory()->create(['role' => 'student', 'active' => true]))->get('/register')->assertRedirect('/student/dashboard');
    }

    public function test_otp_start_stores_encrypted_draft_and_never_creates_an_admin_request(): void
    {
        [$draft,$code] = $this->begin();
        $this->assertDatabaseCount('users', 0);
        $this->assertDatabaseCount('students', 0);
        $this->assertTrue(Hash::check($code, $draft->otp_hash));
        $raw = DB::table('student_registrations')->value('payload');
        $this->assertStringNotContainsString('ana@minsu.edu.ph', $raw);
        $this->assertStringNotContainsString('SecurePass123456', $raw);
        $this->get('/register/verify')->assertInertia(fn (Assert $p) => $p->where('email', 'a***@minsu.edu.ph')->missing('code')->missing('payload'));
        Mail::assertSent(StudentVerificationCode::class, 1);
        $this->assertSame('MinSU CCS email verification', Mail::sent(StudentVerificationCode::class)->first()->envelope()->subject);
    }

    public function test_verification_creates_pending_student_with_requested_details_and_no_login(): void
    {
        $user = $this->verified(['role' => 'super_admin', 'active' => true, 'approval_status' => 'approved']);
        $this->assertSame('student', $user->role);
        $this->assertFalse($user->active);
        $this->assertSame('pending', $user->approval_status);
        $this->assertNotNull($user->email_verified_at);
        $this->assertTrue(Hash::check('SecurePass123456', $user->password));
        $this->assertGuest();
        $this->assertDatabaseHas('students', ['user_id' => $user->id, 'student_number' => 'QA-2026-001', 'year_level' => 2, 'section' => 'BSIT-2A']);
        $this->assertSame('Ana Maria Dela Cruz', $user->name);
        $draft = StudentRegistration::first();
        $this->assertNull($draft->payload);
        $this->assertNull($draft->otp_hash);
        $this->get('/register/verify')->assertInertia(fn (Assert $p) => $p->component('auth/RegistrationStatus')->where('status', 'pending'));
        $this->post('/login', ['email' => $user->email, 'password' => 'SecurePass123456'])->assertSessionHasErrors('email');
        $this->assertGuest();
    }

    public function test_correct_code_cannot_bypass_five_failed_attempts(): void
    {
        [$draft,$code] = $this->begin();
        for ($i = 0; $i < 5; $i++) {
            $this->post('/register/verify', ['code' => '000000'])->assertSessionHasErrors('code');
        }
        $this->assertSame(5, $draft->fresh()->attempts);
        $this->post('/register/verify', ['code' => $code])->assertSessionHasErrors('code');
        $this->assertDatabaseCount('users', 0);
    }

    public function test_expired_code_is_rejected_and_resend_rotates_it(): void
    {
        [$draft,$code] = $this->begin();
        $this->post('/register/resend')->assertSessionHasErrors('email');
        Mail::assertSent(StudentVerificationCode::class, 1);
        $this->travel(10)->minutes();
        $this->post('/register/verify', ['code' => $code])->assertSessionHasErrors('code');
        $this->post('/register/resend')->assertRedirect();
        Mail::assertSent(StudentVerificationCode::class, 2);
        $newCode = Mail::sent(StudentVerificationCode::class)->last()->code;
        $this->assertNotEquals($code, $newCode);
        $this->post('/register/verify', ['code' => $code])->assertSessionHasErrors('code');
        $this->post('/register/verify', ['code' => $newCode])->assertRedirect('/register/verify');
        $this->assertDatabaseCount('users', 1);
    }

    public function test_otp_replay_does_not_create_a_second_account(): void
    {
        [, $code] = $this->begin();
        $this->post('/register/verify', ['code' => $code])->assertRedirect();
        $this->post('/register/verify', ['code' => $code])->assertRedirect();
        $this->assertDatabaseCount('users', 1);
        $this->assertDatabaseCount('students', 1);
        $this->assertDatabaseCount('audit_logs', 1);
    }

    public function test_registration_challenges_cannot_be_read_or_verified_from_another_session(): void
    {
        [$draft,$code] = $this->begin();
        $this->flushSession();
        $this->get('/register/verify?id='.$draft->id)->assertNotFound();
        $this->post('/register/verify', ['id' => $draft->id, 'code' => $code])->assertNotFound();
        $this->assertDatabaseCount('users', 0);
    }

    public function test_email_hourly_limit_and_honeypot_prevent_unverified_queue_spam(): void
    {
        $this->post('/register', $this->data(['website' => 'spam']))->assertSessionHasErrors('website');
        Mail::assertNothingSent();
        $this->begin();
        for ($i = 0; $i < 4; $i++) {
            $this->travel(61)->seconds();
            $this->post('/register/resend')->assertRedirect();
        }
        $this->travel(61)->seconds();
        $this->post('/register/resend')->assertSessionHasErrors('email');
        Mail::assertSent(StudentVerificationCode::class, 5);
        $this->assertDatabaseCount('users', 0);
    }

    public function test_mail_failure_leaves_no_user_or_challenge_and_does_not_expose_code(): void
    {
        Mail::shouldReceive('to')->once()->andReturnSelf();
        Mail::shouldReceive('send')->once()->andThrow(new \RuntimeException('Synthetic delivery failure'));
        $this->post('/register', $this->data())->assertSessionHasErrors('email');
        $this->assertDatabaseCount('student_registrations', 0);
        $this->assertDatabaseCount('users', 0);
    }

    public function test_non_delivery_mail_drivers_fail_closed_outside_tests(): void
    {
        config(['registration.require_delivery' => true]);
        config(['mail.default' => 'log']);
        $this->post('/register', $this->data())->assertSessionHasErrors('email');
        Mail::assertNothingSent();
        $this->assertDatabaseCount('student_registrations', 0);
    }

    public function test_duplicate_student_id_is_rechecked_at_verification(): void
    {
        [$first,$firstCode] = $this->begin();
        $this->flushSession();
        [$second,$secondCode] = $this->begin(['email' => 'other@minsu.edu.ph']);
        $this->withSession(['registration_id' => $first->id])->post('/register/verify', ['code' => $firstCode])->assertRedirect();
        $this->withSession(['registration_id' => $second->id])->post('/register/verify', ['code' => $secondCode])->assertSessionHasErrors('code');
        $this->assertDatabaseCount('users', 1);
        $this->assertDatabaseCount('students', 1);
    }

    public function test_regular_admin_can_approve_verified_student_and_only_then_login_is_possible(): void
    {
        $student = $this->verified();
        $admin = User::factory()->create(['role' => 'admin', 'active' => true]);
        $this->actingAs($admin)->get('/cp/utilities/student-approvals')->assertOk();
        $this->post('/cp/utilities/student-approvals/'.$student->id.'/review', ['decision' => 'approved'])->assertRedirect();
        $student->refresh();
        $this->assertTrue($student->active);
        $this->assertSame('approved', $student->approval_status);
        $this->assertSame($admin->id, $student->reviewed_by);
        $this->assertDatabaseHas('audit_logs', ['actor_id' => $admin->id, 'action' => 'registration.approved', 'subject_id' => $student->id]);
        $this->post('/cp/utilities/student-approvals/'.$student->id.'/review', ['decision' => 'approved'])->assertSessionHasErrors('decision');
        $this->post('/logout');
        $this->post('/login', ['email' => $student->email, 'password' => 'SecurePass123456'])->assertRedirect('/student/dashboard');
        $this->assertAuthenticatedAs($student);
    }

    public function test_rejection_needs_reason_and_still_blocks_login_even_if_active_is_changed(): void
    {
        $student = $this->verified();
        $this->actingAs(User::factory()->create(['role' => 'super_admin', 'active' => true]));
        $url = '/super-admin/approvals/'.$student->id.'/review';
        $this->post($url, ['decision' => 'rejected'])->assertSessionHasErrors('reason');
        $this->post($url, ['decision' => 'rejected', 'reason' => 'Please verify student ID with the college.'])->assertRedirect();
        $student->refresh();
        $this->assertSame('rejected', $student->approval_status);
        $this->assertFalse($student->active);
        $student->forceFill(['active' => true])->save();
        $this->post('/logout');
        $this->post('/login', ['email' => $student->email, 'password' => 'SecurePass123456'])->assertSessionHasErrors('email');
        $this->assertGuest();
    }

    public function test_student_cannot_review_self_and_unverified_or_staff_targets_are_rejected(): void
    {
        $student = $this->verified();
        $review = '/cp/utilities/student-approvals/'.$student->id.'/review';
        $this->actingAs($student)->post($review, ['decision' => 'approved'])->assertForbidden();
        $admin = User::factory()->create(['role' => 'admin', 'active' => true]);
        $this->session(['password_hash_web' => $admin->password]);
        $this->actingAs($admin);
        $this->post('/cp/utilities/student-approvals/'.$admin->id.'/review', ['decision' => 'approved'])->assertNotFound();
        $student->forceFill(['email_verified_at' => null])->save();
        $this->post($review, ['decision' => 'approved'])->assertNotFound();
        $student->forceFill(['active' => true])->save();
        $this->actingAs($student)->get('/student/grades')->assertForbidden();
    }

    public function test_regular_admin_cannot_access_full_control_or_promote_self(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'active' => true, 'super' => true]);
        $this->actingAs($admin);
        $this->assertFalse($admin->isSuperAdministrator());
        foreach (['/cp/users', '/cp/roles', '/cp/user-groups', '/super-admin/audit-log', '/super-admin/accounts'] as $path) {
            $response = $this->getJson($path);
            $this->assertSame(403, $response->status(), $path.' redirected to '.$response->headers->get('Location'));
        }
        $this->postJson('/super-admin/accounts', ['name' => 'Escalation', 'email' => 'escalation@example.test', 'role' => 'super_admin', 'password' => 'SecurePass123456', 'password_confirmation' => 'SecurePass123456'])->assertForbidden();
        $this->get('/cp/collections/announcements/entries')->assertOk();
        $this->postJson('/cp/collections/announcements/entries/default', ['_blueprint' => 'announcements', 'title' => 'Admin update', 'slug' => 'admin-update', 'summary' => 'Summary', 'body' => 'Body', 'published' => false, 'audience' => 'public', 'is_archived' => false])->assertSuccessful();
        $this->assertDatabaseCount('users', 1);
    }

    public function test_super_admin_can_create_regular_and_super_administrators(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'super_admin', 'active' => true]));
        foreach (['admin', 'super_admin'] as $role) {
            $this->post('/super-admin/accounts', ['name' => 'Approved staff', 'email' => $role.'@example.test', 'role' => $role, 'password' => 'SecurePass123456', 'password_confirmation' => 'SecurePass123456'])->assertRedirect();
        }
        $this->assertDatabaseHas('users', ['email' => 'admin@example.test', 'role' => 'admin', 'active' => true]);
        $this->assertDatabaseHas('users', ['email' => 'super_admin@example.test', 'role' => 'super_admin', 'active' => true]);
        $this->assertDatabaseHas('audit_logs', ['action' => 'administrator.created']);
    }

    public function test_native_frontend_auth_cannot_bypass_otp_or_pending_approval(): void
    {
        foreach (['register', 'login', 'profile', 'password', 'password/reset', 'activate', 'passkeys/auth'] as $index => $action) {
            $this->withServerVariables(['REMOTE_ADDR' => '127.0.0.'.($index + 2)]);
            $this->postJson('/!/auth/'.$action, $this->data())->assertNotFound();
        }
        $this->get('/!/auth/passkeys/options')->assertNotFound();
        $this->get('/cp/auth/login')->assertRedirect('/login');
        $this->assertDatabaseCount('users', 0);
        $this->assertGuest();
    }

    public function test_expired_unverified_drafts_can_be_pruned_without_touching_verified_users(): void
    {
        [$draft] = $this->begin();
        $draft->update(['created_at' => now()->subDays(2)]);
        $this->artisan('model:prune', ['--model' => StudentRegistration::class])->assertExitCode(0);
        $this->assertDatabaseCount('student_registrations', 0);
        $this->assertDatabaseCount('users', 0);
    }
}
