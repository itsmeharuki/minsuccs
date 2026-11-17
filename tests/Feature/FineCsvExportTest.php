<?php

namespace Tests\Feature;

use App\Domain\Academics\Student;
use App\Domain\Fines\Fine;
use App\Domain\Fines\FineReset;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Testing\TestResponse;
use Tests\Concerns\IsolatesCmsFiles;
use Tests\TestCase;

class FineCsvExportTest extends TestCase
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

    private function student(string $number, int $year = 3, string $section = 'F1', ?string $name = null): Student
    {
        return Student::create(['user_id' => User::factory()->create(['name' => $name ?? 'CSV Student '.$number])->id, 'student_number' => $number, 'year_level' => $year, 'section' => $section]);
    }

    private function fine(Student $student, User $actor, string $status = 'unpaid', string $violation = 'CSV test fine'): Fine
    {
        return Fine::create(['student_id' => $student->id, 'violation' => $violation, 'amount' => '25.50', 'status' => $status, 'issued_on' => now()->toDateString(), 'updated_by' => $actor->id]);
    }

    private function rows(TestResponse $response): array
    {
        $response->assertOk()->assertHeader('Content-Type', 'text/csv; charset=UTF-8');
        $this->assertStringContainsString('attachment;', $response->headers->get('Content-Disposition'));
        $this->assertStringContainsString('no-store', $response->headers->get('Cache-Control'));
        $csv = $response->streamedContent();
        $this->assertStringStartsWith("\xEF\xBB\xBF", $csv);
        $stream = fopen('php://memory', 'w+');
        fwrite($stream, substr($csv, 3));
        rewind($stream);
        $rows = [];
        while (($row = fgetcsv($stream, null, ',', '"', '')) !== false) {
            $rows[] = $row;
        }
        fclose($stream);

        return $rows;
    }

    public function test_student_csv_exports_all_filtered_pages_and_distinguishes_paid_students(): void
    {
        $actor = $this->actor();
        for ($i = 0; $i < 23; $i++) {
            $this->fine($this->student('EXPORT-'.$i), $actor);
        }
        $this->fine($this->student('OUTSIDE-SECTION', 3, 'F10'), $actor);
        $this->fine($this->student('OUTSIDE-YEAR', 2), $actor);
        $this->fine($this->student('PAID-ONLY'), $actor, 'paid');
        $rows = $this->rows($this->actingAs($actor)->get('/fines/export?report=students&payment_status=unpaid&year_level=3&section=F1&q=EXPORT&student_page=2&page=2'));
        $this->assertCount(24, $rows);
        $this->assertSame('Student ID', $rows[0][0]);
        $this->assertContains('EXPORT-0', array_column($rows, 0));
        $this->assertContains('EXPORT-22', array_column($rows, 0));
        $this->assertNotContains('PAID-ONLY', array_column($rows, 0));
        foreach (array_slice($rows, 1) as $row) {
            $this->assertSame(['3', 'F1', 'Unpaid', '25.50', '0.00'], array_slice($row, 2));
        }
        $paid = $this->rows($this->get('/fines/export?report=students&payment_status=paid&year_level=3&section=F1'));
        $this->assertCount(2, $paid);
        $this->assertSame('PAID-ONLY', $paid[1][0]);
        $this->assertSame('Paid in full', $paid[1][4]);
    }

    public function test_fine_csv_matches_filters_and_quotes_unicode_commas_newlines_and_formula_cells(): void
    {
        $actor = $this->actor();
        $name = '  =HYPERLINK("example")';
        $violation = "@test, quoted \"value\"\nsecond line";
        $student = $this->student('CSV-SAFE', 3, 'F1', $name);
        $this->fine($student, $actor, 'paid', $violation);
        $this->fine($student, $actor, 'unpaid', 'Different violation');
        $rows = $this->rows($this->actingAs($actor)->get('/fines/export?report=fines&status=paid&year_level=3&section=F1&q=CSV-SAFE'));
        $this->assertCount(2, $rows);
        $this->assertSame("'".$name, $rows[1][2]);
        $this->assertSame("'".$violation, $rows[1][5]);
        $this->assertSame('25.50', $rows[1][6]);
        $this->assertSame('Paid', $rows[1][7]);
        $unicode = $this->student('CSV-UNICODE', 3, 'F1', 'Peña, Niño');
        $this->fine($unicode, $actor);
        $rows = $this->rows($this->get('/fines/export?report=fines&q=CSV-UNICODE'));
        $this->assertSame('Peña, Niño', $rows[1][2]);
        $this->getJson('/fines/export?report=unknown')->assertUnprocessable();
        $this->getJson('/fines/export?report=students&payment_status=unknown')->assertUnprocessable();
        $this->getJson('/fines/export?report=fines&view=activity')->assertUnprocessable();
    }

    public function test_homeroom_exports_never_expand_scope_even_with_crafted_class_filters(): void
    {
        $society = $this->actor();
        $this->fine($this->student('HOME-ONLY'), $society);
        $this->fine($this->student('PRIVATE-F10', 3, 'F10'), $society);
        $this->fine($this->student('PRIVATE-YEAR', 2), $society);
        $home = $this->actor('homeroom_treasurer');
        $rows = $this->rows($this->actingAs($home)->get('/fines/export?report=students&year_level=2&section=F10&payment_status=paid'));
        $this->assertCount(2, $rows);
        $this->assertSame('HOME-ONLY', $rows[1][0]);
        $fineRows = $this->rows($this->get('/fines/export?report=fines'));
        $this->assertCount(2, $fineRows);
        $this->assertSame('HOME-ONLY', $fineRows[1][1]);
        $this->assertCount(1, $this->rows($this->get('/fines/export?report=fines&year_level=2&section=F10')));
        $home->forceFill(['fines_year_level' => null, 'fines_section' => null])->save();
        $this->assertCount(1, $this->rows($this->get('/fines/export?report=students')));
    }

    public function test_fine_exports_cross_streaming_chunk_boundaries_without_losing_or_repeating_rows(): void
    {
        $actor = $this->actor();
        $student = $this->student('BULK-CSV');
        Fine::insert(array_fill(0, 501, ['student_id' => $student->id, 'violation' => 'Bulk synthetic fine', 'amount' => '1.00', 'status' => 'unpaid', 'issued_on' => now()->toDateString(), 'updated_by' => $actor->id]));
        $rows = $this->rows($this->actingAs($actor)->get('/fines/export?report=fines&q=BULK-CSV&page=10'));
        $this->assertCount(502, $rows);
        $this->assertCount(501, array_unique(array_column(array_slice($rows, 1), 0)));
        $this->assertDatabaseCount('fines', 501);
    }

    public function test_archived_exports_keep_period_filters_and_cms_and_super_admin_access(): void
    {
        $admin = $this->actor('admin');
        $student = $this->student('ARCHIVED-CSV');
        $fine = $this->fine($student, $admin);
        $reset = FineReset::create(['request_key' => 'csv-archive', 'academic_year' => '2025-2026', 'semester' => 'Second', 'semester_key' => 'second', 'unpaid_handling' => 'archive_all', 'reason' => 'Synthetic archive', 'created_by' => $admin->id, 'fines_count' => 1, 'amount_total' => 25.5, 'unpaid_total' => 25.5, 'closed_at' => now()]);
        $fine->update(['fine_reset_id' => $reset->id]);
        $current = $this->rows($this->actingAs($admin)->get('/cp/utilities/student-fines/export?report=fines'));
        $this->assertCount(1, $current);
        $archive = $this->rows($this->get('/cp/utilities/student-fines/export?report=fines&view=history&semester='.$reset->id));
        $this->assertCount(2, $archive);
        $this->assertSame(['2025-2026', 'Second'], array_slice($archive[1], 10));
        $this->getJson('/cp/utilities/student-fines/export?report=students&view=history')->assertUnprocessable();
        $this->rows($this->actingAs($this->actor('super_admin'))->get('/super-admin/fines/export?report=students&payment_status='));
        $this->actingAs($this->actor('student'))->get('/fines/export?report=fines')->assertForbidden();
        auth()->logout();
        $this->get('/fines/export?report=fines')->assertRedirect('/login');
        $this->assertDatabaseCount('fines', 1);
    }
}
