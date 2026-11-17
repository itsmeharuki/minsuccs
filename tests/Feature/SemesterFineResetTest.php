<?php

namespace Tests\Feature;

use App\Domain\Academics\Student;
use App\Domain\Fines\Fine;
use App\Domain\Fines\FineReset;
use App\Domain\Fines\StudentFines;
use App\Models\User;
use App\Services\Fines\ResetFines;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Concerns\IsolatesCmsFiles;
use Tests\TestCase;

class SemesterFineResetTest extends TestCase
{
    use IsolatesCmsFiles, RefreshDatabase;

    private const PAGE = '/cp/utilities/student-fines';

    private const PASSWORD = 'Synthetic-reset-password9!';

    private User $admin;

    private User $owner;

    private Student $student;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        $this->initializeCmsFiles();
        $this->admin = User::factory()->create(['role' => 'admin', 'active' => true, 'password' => self::PASSWORD]);
        $this->owner = User::factory()->create(['role' => 'student', 'active' => true]);
        $this->student = Student::create(['user_id' => $this->owner->id, 'student_number' => 'RESET-SYN-001']);
    }

    protected function tearDown(): void
    {
        $this->removeCmsFiles();
        parent::tearDown();
    }

    private function fine(array $overrides = []): Fine
    {
        return Fine::create([...['student_id' => $this->student->id, 'violation' => 'Synthetic semester fine', 'amount' => '25.50', 'issued_on' => '2026-10-20', 'status' => 'unpaid', 'updated_by' => $this->admin->id, 'notes' => 'Private staff note'], ...$overrides]);
    }

    private function payload(array $overrides = []): array
    {
        return [...['academic_year' => '2026-2027', 'semester' => 'First semester', 'reason' => 'Synthetic semester closing', 'unpaid_handling' => 'archive_all', 'preview_token' => app(ResetFines::class)->preview($this->admin)['token'], 'confirmation' => 'RESET', 'current_password' => self::PASSWORD], ...$overrides];
    }

    public function test_cms_reset_preserves_records_and_student_private_history(): void
    {
        $unpaid = $this->fine();
        $paid = $this->fine(['status' => 'paid', 'amount' => '30.25', 'settled_on' => '2026-10-21', 'reference' => 'SYN-OR']);
        $waived = $this->fine(['status' => 'waived']);
        $other = User::factory()->create(['role' => 'student', 'active' => true]);
        $this->actingAs($this->admin)->get(self::PAGE.'?reset=1&q=does-not-match')->assertOk()->assertSee('Reset semester fines')->assertSee('81.25');
        $this->post(self::PAGE.'/reset', $this->payload())->assertRedirect();
        $batch = FineReset::sole();
        $this->assertSame(3, $batch->fines_count);
        $this->assertSame('81.25', $batch->amount_total);
        $this->assertSame('25.50', $batch->unpaid_total);
        $this->assertSame(3, Fine::count());
        $this->assertSame('unpaid', $unpaid->fresh()->status);
        $this->assertSame('paid', $paid->fresh()->status);
        $this->assertSame('waived', $waived->fresh()->status);
        $this->assertSame('SYN-OR', $paid->fresh()->reference);
        $this->assertSame('2026-10-21', $paid->fresh()->settled_on->toDateString());
        $this->assertSame('Private staff note', $paid->fresh()->notes);
        $this->assertDatabaseHas('audit_logs', ['action' => 'fines.semester_reset', 'subject_id' => $batch->id, 'actor_id' => $this->admin->id]);
        $this->assertSame(3, DB::table('audit_logs')->where('action', 'fine.archived')->count());
        $this->assertDatabaseHas('audit_logs', ['action' => 'fine.archived', 'subject_type' => 'fine', 'subject_id' => $paid->id, 'actor_id' => $this->admin->id]);
        $this->get(self::PAGE.'?view=activity')->assertOk()->assertSee('Semester archived')->assertSee('2026-2027')->assertSee('First semester')->assertDontSee('Synthetic semester closing');
        $service = app(StudentFines::class);
        $this->assertSame('0.00', $service->summary($this->owner)['unpaid_total']);
        $this->assertSame(0, $service->forStudent($this->owner)['total']);
        $history = $service->forStudent($this->owner, true);
        $this->assertSame(3, $history['total']);
        $this->assertSame('2026-2027', $history['data'][0]->academic_year);
        $this->assertStringNotContainsString('Private staff note', json_encode($history));
        $this->assertStringNotContainsString('Synthetic semester closing', json_encode($history));
        $this->assertCount(1, $service->historyPeriods($this->owner));
        $this->assertSame(0, $service->forStudent($other, true, $batch->id)['total']);
        $this->assertCount(0, $service->historyPeriods($other));
        $this->get(self::PAGE.'?view=history')->assertOk()->assertSee('Status at reset')->assertDontSee('>Edit<', false);
        $this->actingAs($this->owner)->get('/student/fines?view=history&semester='.$batch->id)->assertOk()->assertDontSee('Private staff note');
    }

    public function test_carry_policy_keeps_unpaid_current_and_archives_settled_only(): void
    {
        $unpaid = $this->fine();
        $paid = $this->fine(['status' => 'paid']);
        $this->fine(['status' => 'waived']);
        $this->actingAs($this->admin)->post(self::PAGE.'/reset', $this->payload(['unpaid_handling' => 'carry_unpaid']))->assertRedirect();
        $this->assertNull($unpaid->fresh()->fine_reset_id);
        $this->assertNotNull($paid->fresh()->fine_reset_id);
        $this->assertSame(2, FineReset::sole()->fines_count);
        $this->assertSame('25.50', app(StudentFines::class)->summary($this->owner)['unpaid_total']);
        $this->assertSame(2, app(StudentFines::class)->forStudent($this->owner, true)['total']);
        $this->put(self::PAGE.'/'.$unpaid->id, ['student_number' => 'RESET-SYN-001', 'violation' => 'Carried fine', 'amount' => '25.50', 'issued_on' => '2026-10-20', 'status' => 'paid'])->assertSessionHasNoErrors();
    }

    public function test_archived_fines_cannot_be_edited_by_any_staff_role(): void
    {
        $fine = $this->fine();
        $this->actingAs($this->admin)->post(self::PAGE.'/reset', $this->payload())->assertRedirect();
        foreach (['admin' => self::PAGE, 'super_admin' => '/super-admin/fines', 'society_treasurer' => '/fines'] as $role => $path) {
            $actor = $role === 'admin' ? $this->admin : User::factory()->create(['role' => $role, 'active' => true]);
            $this->actingAs($actor)->get($path.'?edit='.$fine->id)->assertNotFound();
            $this->put($path.'/'.$fine->id, ['student_number' => 'RESET-SYN-001', 'violation' => 'Tampered', 'amount' => '99', 'issued_on' => '2026-10-20', 'status' => 'paid'])->assertSessionHasErrors('fine');
            $this->get($path.'?view=history')->assertOk()->assertSee('Previous semester fines')->assertDontSee('Confirm semester reset');
        }
        $this->assertSame('25.50', $fine->fresh()->amount);
        $this->assertSame('unpaid', $fine->fresh()->status);
    }

    public function test_only_active_cms_admin_can_reset(): void
    {
        $this->fine();
        $payload = $this->payload();
        foreach (['student', 'super_admin', 'society_treasurer'] as $role) {
            $actor = $role === 'student' ? $this->owner : User::factory()->create(['role' => $role, 'active' => true]);
            $this->actingAs($actor)->post(self::PAGE.'/reset', $payload)->assertForbidden();
        }
        $this->admin->forceFill(['active' => false])->save();
        $response = $this->actingAs($this->admin)->post(self::PAGE.'/reset', $payload);
        $this->assertContains($response->status(), [302, 403]);
        $this->assertSame(0, FineReset::count());
        $this->assertSame(1, Fine::whereNull('fine_reset_id')->count());
    }

    public function test_password_confirmation_and_explicit_policy_are_required(): void
    {
        $this->fine();
        $this->actingAs($this->admin)->post(self::PAGE.'/reset', $this->payload(['current_password' => 'wrong', 'confirmation' => 'no', 'unpaid_handling' => '', 'academic_year' => '2026-2029', 'reason' => '']))->assertSessionHasErrors(['current_password', 'confirmation', 'unpaid_handling', 'academic_year', 'reason']);
        $this->assertSame(0, FineReset::count());
    }

    public function test_changed_expired_and_forged_reviews_do_not_reset_records(): void
    {
        $fine = $this->fine();
        $payload = $this->payload();
        $fine->update(['amount' => '40.00']);
        $this->actingAs($this->admin)->post(self::PAGE.'/reset', $payload)->assertSessionHasErrors('preview_token');
        $payload = $this->payload();
        $this->travel(11)->minutes();
        $this->post(self::PAGE.'/reset', $payload)->assertSessionHasErrors('preview_token');
        $this->post(self::PAGE.'/reset', $this->payload(['preview_token' => 'forged']))->assertSessionHasErrors('preview_token');
        $this->assertSame(0, FineReset::count());
    }

    public function test_repeat_submission_is_idempotent_and_same_semester_cannot_be_reset_twice(): void
    {
        $this->fine();
        $payload = $this->payload();
        $this->actingAs($this->admin)->post(self::PAGE.'/reset', $payload)->assertRedirect();
        $new = $this->fine(['violation' => 'New semester fine']);
        $this->post(self::PAGE.'/reset', $payload)->assertRedirect();
        $this->assertSame(1, FineReset::count());
        $this->assertNull($new->fresh()->fine_reset_id);
        $this->assertSame(1, DB::table('audit_logs')->where('action', 'fines.semester_reset')->count());
        $this->post(self::PAGE.'/reset', $this->payload(['semester' => '  FIRST   SEMESTER  ']))->assertSessionHasErrors('semester');
        $this->assertNull($new->fresh()->fine_reset_id);
    }

    public function test_nothing_is_reset_if_no_records_qualify(): void
    {
        $this->fine();
        $this->actingAs($this->admin)->post(self::PAGE.'/reset', $this->payload(['unpaid_handling' => 'carry_unpaid']))->assertSessionHasErrors('unpaid_handling');
        $this->assertSame(0, FineReset::count());
        $this->assertSame(1, Fine::whereNull('fine_reset_id')->count());
    }

    public function test_student_history_pagination_preserves_semester_and_ignores_supplied_identity(): void
    {
        for ($i = 0; $i < 31; $i++) {
            $this->fine();
        }
        $other = User::factory()->create(['role' => 'student', 'active' => true]);
        $otherStudent = Student::create(['user_id' => $other->id, 'student_number' => 'RESET-SYN-002']);
        $this->fine(['student_id' => $otherStudent->id, 'violation' => 'Another student private charge']);
        $this->actingAs($this->admin)->post(self::PAGE.'/reset', $this->payload())->assertRedirect();
        $id = FineReset::sole()->id;
        $this->actingAs($this->owner)->get('/student/fines?view=history&semester='.$id.'&student_id='.$otherStudent->id)
            ->assertInertia(fn (Assert $page) => $page->where('fines.total', 31)->has('fines.data', 30)
                ->where('fineSummary.unpaid_total', '0.00')->has('finePeriods', 1)
                ->where('fines.next_page_url', fn ($url) => str_contains($url, 'view=history') && str_contains($url, 'semester='.$id))
                ->missing('fines.data.0.notes')->missing('fines.data.0.reason'));
        $this->get('/student/fines?view=history&semester='.$id.'&page=2')
            ->assertInertia(fn (Assert $page) => $page->where('fines.total', 31)->has('fines.data', 1));
    }
}
