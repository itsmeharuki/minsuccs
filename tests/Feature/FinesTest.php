<?php

namespace Tests\Feature;

use App\Domain\Academics\Student;
use App\Domain\Fines\Fine;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Concerns\IsolatesCmsFiles;
use Tests\TestCase;

class FinesTest extends TestCase
{
    use IsolatesCmsFiles, RefreshDatabase;

    private const PAGE = '/cp/utilities/student-fines';

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        $this->initializeCmsFiles();
        $this->travelTo(CarbonImmutable::parse('2026-10-27 10:00:00', 'Asia/Manila'));
    }

    protected function tearDown(): void
    {
        $this->removeCmsFiles();
        parent::tearDown();
    }

    private function user(string $role = 'student', bool $active = true): User
    {
        if ($role === 'admin' && ($existing = User::where('role', 'admin')->first())) {
            $existing->forceFill(['active' => $active])->save();

            return $existing;
        }

        return User::factory()->create(['role' => $role, 'active' => $active]);
    }

    private function student(string $number, string $name = 'Synthetic Student'): array
    {
        $user = User::factory()->create(['role' => 'student', 'active' => true, 'name' => $name]);

        return [$user, Student::create(['user_id' => $user->id, 'student_number' => $number])];
    }

    private function fine(Student $student, array $attributes = []): Fine
    {
        return Fine::create([...['student_id' => $student->id, 'violation' => 'Synthetic violation', 'amount' => '50.00', 'issued_on' => '2026-10-20', 'status' => 'unpaid', 'updated_by' => $this->user('admin')->id], ...$attributes]);
    }

    private function payload(array $overrides = []): array
    {
        return [...['student_number' => 'SYN-001', 'violation' => 'Absent from college assembly', 'amount' => '75.50', 'issued_on' => '2026-10-21', 'status' => 'unpaid'], ...$overrides];
    }

    public function test_student_fine_search_remains_scoped_to_owner_and_keeps_totals(): void
    {
        [$owner, $student] = $this->student('SEARCH-OWN');
        [, $other] = $this->student('SEARCH-OTHER');
        $this->fine($student, ['violation' => 'Needle own fine']);
        $this->fine($student, ['violation' => 'Unrelated own fine']);
        $this->fine($other, ['violation' => 'Needle private fine']);
        $this->actingAs($owner)->get('/student/fines?q=Needle')->assertInertia(fn (Assert $p) => $p->has('fines.data', 1)->where('fines.data.0.violation', 'Needle own fine')->where('fineSummary.unpaid_count', 2));
        $this->get('/student/fines?q=private')->assertInertia(fn (Assert $p) => $p->has('fines.data', 0));
    }

    public function test_admin_records_fine_in_cms_with_audit_and_overview_totals(): void
    {
        [, $student] = $this->student('SYN-001', 'Juan Synthetic');
        $admin = $this->user('admin');
        $this->actingAs($admin)->get(self::PAGE)->assertOk()->assertSee('Student fines')->assertSee('No fines recorded yet.');
        $this->post(self::PAGE, $this->payload(['violation' => '<b>Absent</b> from assembly']))->assertRedirect(self::PAGE);
        $fine = Fine::firstOrFail();
        $this->assertSame($student->id, $fine->student_id);
        $this->assertSame('Absent from assembly', $fine->violation);
        $this->assertSame('75.50', $fine->amount);
        $this->assertSame('manual', $fine->source);
        $this->assertNull($fine->settled_on);
        $this->assertDatabaseHas('audit_logs', ['action' => 'fine.created', 'subject_type' => 'fine', 'subject_id' => $fine->id, 'actor_id' => $admin->id]);
        $this->get(self::PAGE)->assertSee('Juan Synthetic')->assertSee('75.50');
        $this->get(self::PAGE.'?q=SYN-001&status=unpaid')->assertSee('Absent from assembly');
        $this->get(self::PAGE.'?status=paid')->assertDontSee('Absent from assembly')->assertSee('No matching fines.');
        $this->get('/cp/utilities/college-overview')->assertOk()->assertSee('Student fines');
    }

    public function test_super_admin_settles_and_reopens_a_fine(): void
    {
        [, $student] = $this->student('SYN-001');
        $fine = $this->fine($student);
        $this->actingAs($this->user('super_admin'))->get('/super-admin/fines'.'?edit='.$fine->id)->assertOk()->assertSee('Edit fine')->assertSee('SYN-001')->assertSee('Synthetic violation');
        $this->put('/super-admin/fines'.'/'.$fine->id, $this->payload(['amount' => '50', 'issued_on' => '2026-10-20', 'status' => 'paid', 'reference' => 'OR-123']))->assertRedirect('/super-admin/fines');
        $fine->refresh();
        $this->assertSame('paid', $fine->status);
        $this->assertSame('2026-10-27', $fine->settled_on->toDateString());
        $this->assertSame('OR-123', $fine->reference);
        $this->assertDatabaseHas('audit_logs', ['action' => 'fine.updated', 'subject_id' => $fine->id]);
        $this->put('/super-admin/fines'.'/'.$fine->id, $this->payload(['amount' => '50', 'issued_on' => '2026-10-20', 'status' => 'unpaid', 'reference' => 'OR-123']))->assertRedirect();
        $fine->refresh();
        $this->assertNull($fine->settled_on);
        $this->assertNull($fine->reference);
        $this->put('/super-admin/fines'.'/999999', $this->payload())->assertNotFound();
    }

    public function test_fine_validation_rejects_bad_input(): void
    {
        $this->student('SYN-001');
        $this->actingAs($this->user('admin'))->from(self::PAGE);
        $this->post(self::PAGE, $this->payload(['student_number' => 'UNKNOWN']))->assertSessionHasErrors('student_number');
        $this->post(self::PAGE, $this->payload(['amount' => '0']))->assertSessionHasErrors('amount');
        $this->post(self::PAGE, $this->payload(['amount' => '-5']))->assertSessionHasErrors('amount');
        $this->post(self::PAGE, $this->payload(['amount' => '1.234']))->assertSessionHasErrors('amount');
        $this->post(self::PAGE, $this->payload(['issued_on' => '2026-11-30']))->assertSessionHasErrors('issued_on');
        $this->post(self::PAGE, $this->payload(['status' => 'deleted']))->assertSessionHasErrors('status');
        $this->post(self::PAGE, $this->payload(['status' => 'paid', 'settled_on' => '2026-10-01']))->assertSessionHasErrors('settled_on');
        $this->post(self::PAGE, $this->payload(['violation' => '']))->assertSessionHasErrors('violation');
        $this->assertSame(0, Fine::count());
        $this->assertDatabaseMissing('audit_logs', ['action' => 'fine.created']);
    }

    public function test_student_sees_only_own_fines(): void
    {
        [$owner, $mine] = $this->student('SYN-001');
        [, $theirs] = $this->student('SYN-002');
        $this->fine($mine, ['violation' => 'My unpaid fine', 'amount' => '20.00', 'notes' => 'Private admin note']);
        $this->fine($mine, ['violation' => 'My paid fine', 'amount' => '30.00', 'status' => 'paid', 'settled_on' => '2026-10-22']);
        $this->fine($theirs, ['violation' => 'Another student fine', 'amount' => '999.00']);
        $this->actingAs($owner)->get('/student/fines')->assertOk()->assertInertia(fn (Assert $p) => $p->component('student/Portal')->has('fines.data', 2)->where('fines.data.0.violation', 'My unpaid fine')->where('fineSummary.unpaid_total', '20.00')->where('fineSummary.unpaid_count', 1)->missing('fines.data.0.notes'));
        $this->get('/student/fines')->assertDontSee('Another student fine')->assertDontSee('Private admin note');
        $this->get('/student/dashboard')->assertInertia(fn (Assert $p) => $p->where('fineSummary.unpaid_total', '20.00')->where('fineSummary.unpaid_count', 1));
    }

    public function test_fines_management_is_administrator_only_and_cannot_be_deleted(): void
    {
        [$student, $record] = $this->student('SYN-001');
        $fine = $this->fine($record);
        $this->get(self::PAGE)->assertRedirect('/login');
        $this->get('/student/fines')->assertRedirect('/login');
        $this->actingAs($student);
        $this->get(self::PAGE)->assertForbidden();
        $this->post(self::PAGE, $this->payload())->assertForbidden();
        $this->put(self::PAGE.'/'.$fine->id, $this->payload(['status' => 'waived']))->assertForbidden();
        $this->assertSame('unpaid', $fine->fresh()->status);
        $this->actingAs($this->user('admin'))->get('/student/fines')->assertForbidden();
        $this->delete(self::PAGE.'/'.$fine->id)->assertStatus(405);
        $this->assertNotNull($fine->fresh());
        $this->actingAs($this->user('admin', false))->get(self::PAGE)->assertForbidden();
    }
}
