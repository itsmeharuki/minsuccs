<?php

namespace Tests\Feature;

use App\Domain\Academics\Student;
use App\Domain\Fines\Fine;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class FinesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        $this->travelTo(CarbonImmutable::parse('2026-10-27 10:00:00', 'Asia/Manila'));
    }

    private function user(string $role = 'student', bool $active = true): User
    {
        return User::factory()->create(['role' => $role, 'active' => $active]);
    }

    private function student(string $number): array
    {
        $user = $this->user();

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

    public function test_admin_records_fine_with_audit_and_dashboard_totals(): void
    {
        [, $student] = $this->student('SYN-001');
        $admin = $this->user('admin');
        $this->actingAs($admin)->get('/admin/fines')->assertOk();
        $this->get('/admin/fines/create')->assertOk()->assertInertia(fn (Assert $p) => $p->component('admin/FineEditor')->has('students', 1));
        $this->post('/admin/fines', $this->payload(['violation' => '<b>Absent</b> from assembly']))->assertRedirect('/admin/fines');
        $fine = Fine::firstOrFail();
        $this->assertSame($student->id, $fine->student_id);
        $this->assertSame('Absent from assembly', $fine->violation);
        $this->assertSame('75.50', $fine->amount);
        $this->assertSame('manual', $fine->source);
        $this->assertNull($fine->settled_on);
        $this->assertDatabaseHas('audit_logs', ['action' => 'fine.created', 'subject_type' => 'fine', 'subject_id' => $fine->id, 'actor_id' => $admin->id]);
        $this->get('/admin/dashboard')->assertInertia(fn (Assert $p) => $p->where('fines.unpaid_total', '75.50')->where('fines.unpaid_students', 1)->where('fines.paid_total', '0.00'));
        $this->get('/admin/fines?q=SYN-001&status=unpaid')->assertInertia(fn (Assert $p) => $p->has('fines.data', 1)->where('summary.unpaid_total', '75.50'));
        $this->get('/admin/fines?status=paid')->assertInertia(fn (Assert $p) => $p->has('fines.data', 0));
    }

    public function test_settling_a_fine_records_date_and_reopening_clears_it(): void
    {
        [, $student] = $this->student('SYN-001');
        $fine = $this->fine($student);
        $this->actingAs($this->user('admin'))->get("/admin/fines/{$fine->id}/edit")->assertOk()->assertInertia(fn (Assert $p) => $p->where('fine.student_number', 'SYN-001')->where('fine.issued_on', '2026-10-20'));
        $this->put("/admin/fines/{$fine->id}", $this->payload(['amount' => '50', 'issued_on' => '2026-10-20', 'status' => 'paid', 'reference' => 'OR-123']))->assertRedirect('/admin/fines');
        $fine->refresh();
        $this->assertSame('paid', $fine->status);
        $this->assertSame('2026-10-27', $fine->settled_on->toDateString());
        $this->assertSame('OR-123', $fine->reference);
        $this->assertDatabaseHas('audit_logs', ['action' => 'fine.updated', 'subject_id' => $fine->id]);
        $this->get('/admin/dashboard')->assertInertia(fn (Assert $p) => $p->where('fines.unpaid_total', '0.00')->where('fines.paid_total', '50.00'));
        $this->put("/admin/fines/{$fine->id}", $this->payload(['amount' => '50', 'issued_on' => '2026-10-20', 'status' => 'unpaid', 'reference' => 'OR-123']))->assertRedirect();
        $fine->refresh();
        $this->assertNull($fine->settled_on);
        $this->assertNull($fine->reference);
    }

    public function test_fine_validation_rejects_bad_input(): void
    {
        $this->student('SYN-001');
        $this->actingAs($this->user('admin'));
        $this->post('/admin/fines', $this->payload(['student_number' => 'UNKNOWN']))->assertSessionHasErrors('student_number');
        $this->post('/admin/fines', $this->payload(['amount' => '0']))->assertSessionHasErrors('amount');
        $this->post('/admin/fines', $this->payload(['amount' => '-5']))->assertSessionHasErrors('amount');
        $this->post('/admin/fines', $this->payload(['amount' => '1.234']))->assertSessionHasErrors('amount');
        $this->post('/admin/fines', $this->payload(['issued_on' => '2026-11-30']))->assertSessionHasErrors('issued_on');
        $this->post('/admin/fines', $this->payload(['status' => 'deleted']))->assertSessionHasErrors('status');
        $this->post('/admin/fines', $this->payload(['status' => 'paid', 'settled_on' => '2026-10-01']))->assertSessionHasErrors('settled_on');
        $this->post('/admin/fines', $this->payload(['violation' => '']))->assertSessionHasErrors('violation');
        $this->assertSame(0, Fine::count());
        $this->assertDatabaseMissing('audit_logs', ['action' => 'fine.created']);
    }

    public function test_student_sees_only_own_fines(): void
    {
        [$owner, $mine] = $this->student('SYN-001');
        [, $theirs] = $this->student('SYN-002');
        $this->fine($mine, ['violation' => 'My unpaid fine', 'amount' => '20.00']);
        $this->fine($mine, ['violation' => 'My paid fine', 'amount' => '30.00', 'status' => 'paid', 'settled_on' => '2026-10-22']);
        $this->fine($theirs, ['violation' => 'Another student fine', 'amount' => '999.00']);
        $this->actingAs($owner)->get('/student/fines')->assertOk()->assertInertia(fn (Assert $p) => $p->component('student/Portal')->has('fines.data', 2)->where('fines.data.0.violation', 'My unpaid fine')->where('fineSummary.unpaid_total', '20.00')->where('fineSummary.unpaid_count', 1)->missing('fines.data.0.notes'));
        $this->get('/student/fines')->assertDontSee('Another student fine');
        $this->get('/student/dashboard')->assertInertia(fn (Assert $p) => $p->where('fineSummary.unpaid_total', '20.00')->where('fineSummary.unpaid_count', 1));
    }

    public function test_fines_are_admin_only_and_cannot_be_deleted(): void
    {
        [$student, $record] = $this->student('SYN-001');
        $fine = $this->fine($record);
        $this->get('/admin/fines')->assertRedirect('/login');
        $this->get('/student/fines')->assertRedirect('/login');
        $this->actingAs($student);
        $this->get('/admin/fines')->assertForbidden();
        $this->get("/admin/fines/{$fine->id}/edit")->assertForbidden();
        $this->post('/admin/fines', $this->payload())->assertForbidden();
        $this->put("/admin/fines/{$fine->id}", $this->payload(['status' => 'waived']))->assertForbidden();
        $this->assertSame('unpaid', $fine->fresh()->status);
        $this->actingAs($this->user('admin'))->get('/student/fines')->assertForbidden();
        $this->delete("/admin/fines/{$fine->id}")->assertStatus(405);
        $this->assertNotNull($fine->fresh());
        $this->actingAs($this->user('admin', false))->get('/admin/fines')->assertForbidden();
    }
}
