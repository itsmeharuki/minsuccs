<?php

namespace Tests\Feature;

use App\Domain\Academics\Student;
use App\Domain\Fines\Fine;
use App\Domain\Fines\FineReset;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\IsolatesCmsFiles;
use Tests\TestCase;

class FinePaymentOverviewTest extends TestCase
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

    private function actor(string $role = 'society_treasurer'): User
    {
        return User::factory()->create(['role' => $role, 'active' => true, 'fines_year_level' => 3, 'fines_section' => 'F1']);
    }

    private function student(string $number, int $year = 3, string $section = 'F1'): Student
    {
        return Student::create(['user_id' => User::factory()->create(['name' => 'Synthetic '.$number])->id, 'student_number' => $number, 'year_level' => $year, 'section' => $section]);
    }

    private function fine(Student $student, User $actor, string $status, string $amount = '25.00'): Fine
    {
        return Fine::create(['student_id' => $student->id, 'violation' => 'Synthetic report fixture', 'amount' => $amount, 'status' => $status, 'issued_on' => now()->toDateString(), 'updated_by' => $actor->id]);
    }

    public function test_student_counts_handle_mixed_multiple_waived_zero_and_archived_fines_without_double_counting(): void
    {
        $actor = $this->actor();
        $mixed = $this->student('MIXED');
        $this->fine($mixed, $actor, 'unpaid');
        $this->fine($mixed, $actor, 'unpaid');
        $this->fine($mixed, $actor, 'paid', '10.00');
        $paid = $this->student('PAID');
        $this->fine($paid, $actor, 'paid', '40.00');
        $this->fine($paid, $actor, 'paid', '10.00');
        $waived = $this->student('WAIVED');
        $this->fine($waived, $actor, 'waived');
        $this->student('NONE');
        $zero = $this->student('ZERO');
        $this->fine($zero, $actor, 'unpaid', '0.00');
        $archived = $this->student('ARCHIVED');
        $reset = FineReset::create(['request_key' => 'payment-overview', 'academic_year' => '2025-2026', 'semester' => 'Second', 'semester_key' => 'second', 'unpaid_handling' => 'archive_all', 'reason' => 'Synthetic archive', 'created_by' => $actor->id, 'fines_count' => 1, 'amount_total' => 25, 'unpaid_total' => 25, 'closed_at' => now()]);
        $this->fine($archived, $actor, 'unpaid')->update(['fine_reset_id' => $reset->id]);

        $response = $this->actingAs($actor)->get('/fines')->assertOk();
        $response->assertViewHas('paymentTotals', fn ($totals) => (int) $totals->students === 6 && (int) $totals->unpaid === 2 && (int) $totals->paid === 1 && (int) $totals->waived === 1 && (int) $totals->no_fines === 2 && (float) $totals->outstanding === 50.0 && (float) $totals->collected === 60.0);
        $response->assertViewHas('paymentRoster', fn ($rows) => $rows->total() === 2 && $rows->pluck('student_number')->sort()->values()->all() === ['MIXED', 'ZERO']);
        $this->get('/fines?payment_status=paid')->assertViewHas('paymentRoster', fn ($rows) => $rows->total() === 1 && $rows->first()->student_number === 'PAID');
        $this->get('/fines?payment_status=waived')->assertViewHas('paymentRoster', fn ($rows) => $rows->total() === 1);
        $this->get('/fines?payment_status=no_fines')->assertViewHas('paymentRoster', fn ($rows) => $rows->total() === 2);
        $this->get('/fines?payment_status=')->assertViewHas('paymentRoster', fn ($rows) => $rows->total() === 6);
        $this->getJson('/fines?payment_status=unknown')->assertUnprocessable();
    }

    public function test_exact_year_section_roster_filters_do_not_change_overall_section_counts_and_keep_pagination(): void
    {
        $actor = $this->actor();
        foreach ([[3, 'F1'], [3, 'F10'], [2, 'F1']] as $index => [$year, $section]) {
            $this->fine($this->student('SECTION-'.$index, $year, $section), $actor, 'paid');
        }
        for ($i = 0; $i < 21; $i++) {
            $this->fine($this->student('PAGE-'.$i), $actor, 'unpaid');
        }
        $this->actingAs($actor)->get('/fines?payment_status=paid&year_level=3&section=F1&q=SECTION')->assertOk()
            ->assertViewHas('paymentRoster', fn ($rows) => $rows->total() === 1 && $rows->first()->student_number === 'SECTION-0')
            ->assertViewHas('paymentSections', fn ($rows) => $rows->count() === 3 && (int) $rows->where('year_level', 3)->where('section', 'F1')->first()->unpaid === 21)
            ->assertViewHas('paymentTotals', fn ($totals) => (int) $totals->students === 24);
        $this->get('/fines?payment_status=unpaid&year_level=3&section=F1&student_page=2')
            ->assertViewHas('paymentRoster', fn ($rows) => $rows->total() === 21 && $rows->count() === 1 && str_contains($rows->previousPageUrl(), 'section=F1') && str_contains($rows->previousPageUrl(), 'payment_status=unpaid'));
    }

    public function test_homeroom_has_no_payment_or_class_filters_and_all_reports_are_server_scoped(): void
    {
        $society = $this->actor();
        $this->fine($this->student('OWN-UNPAID'), $society, 'unpaid');
        $this->fine($this->student('OWN-PAID'), $society, 'paid');
        $this->fine($this->student('PRIVATE-OUTSIDE', 3, 'F10'), $society, 'unpaid');
        $this->fine($this->student('PRIVATE-YEAR', 2, 'F1'), $society, 'paid');
        $this->actingAs($this->actor('homeroom_treasurer'))->get('/fines?payment_status=paid&year_level=2&section=F10')->assertOk()
            ->assertDontSee('Filter students by payment status')->assertDontSee('Filter by section')->assertDontSee('aria-label="Fine status"', false)
            ->assertDontSee('PRIVATE-OUTSIDE')->assertDontSee('PRIVATE-YEAR')
            ->assertViewHas('paymentRoster', fn ($rows) => $rows->total() === 2 && $rows->first()->student_number === 'OWN-UNPAID')
            ->assertViewHas('paymentSections', fn ($rows) => $rows->count() === 1 && $rows->first()->section === 'F1')
            ->assertViewHas('paymentTotals', fn ($totals) => (int) $totals->students === 2 && (int) $totals->unpaid === 1 && (int) $totals->paid === 1);
        $this->actingAs($this->actor('student'))->get('/fines')->assertForbidden();
        auth()->logout();
        $this->get('/fines')->assertRedirect('/login');
    }

    public function test_cms_admin_and_super_admin_receive_the_same_read_only_overview(): void
    {
        $admin = $this->actor('admin');
        $this->fine($this->student('ADMIN-REPORT'), $admin, 'unpaid');
        $this->actingAs($admin)->get('/cp/utilities/student-fines')->assertOk()->assertSee('Who still needs to pay?')->assertSee('ADMIN-REPORT');
        $this->actingAs($this->actor('super_admin'))->get('/super-admin/fines')->assertOk()->assertSee('Payment progress per section')->assertSee('ADMIN-REPORT');
        $this->assertDatabaseCount('fines', 1);
    }
}
