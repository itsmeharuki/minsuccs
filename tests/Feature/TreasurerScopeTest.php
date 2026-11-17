<?php

namespace Tests\Feature;

use App\Domain\Academics\Student;
use App\Domain\Fines\Fine;
use App\Domain\Fines\FineAccess;
use App\Domain\Fines\FineReset;
use App\Models\User;
use App\Services\Fines\SaveFine;
use Database\Seeders\StaffAccountSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class TreasurerScopeTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
    }

    private function treasurer(string $role = 'homeroom_treasurer'): User
    {
        return User::factory()->create(['role' => $role, 'active' => true, 'fines_year_level' => 3, 'fines_section' => 'F1']);
    }

    private function student(string $number, int $year, string $section): Student
    {
        return Student::create(['user_id' => User::factory()->create()->id, 'student_number' => $number, 'year_level' => $year, 'section' => $section]);
    }

    private function payload(string $number): array
    {
        return ['student_number' => $number, 'violation' => 'Synthetic fine '.$number, 'amount' => '25.00', 'issued_on' => now()->toDateString(), 'status' => 'unpaid'];
    }

    public function test_society_class_filters_combine_with_status_search_and_preserve_links(): void
    {
        $society = $this->treasurer('society_treasurer');
        foreach ([[3, 'F1'], [3, 'F10'], [2, 'F1']] as $index => [$year, $section]) {
            $student = $this->student('FILTER-'.$index, $year, $section);
            app(SaveFine::class)->execute($society, $this->payload($student->student_number));
        }
        $this->actingAs($society)->get('/fines?year_level=3&section=F1&q=FILTER&status=unpaid')->assertOk()
            ->assertSee('Filter by year level')->assertSee('Filter by section')
            ->assertViewHas('fines', fn ($rows) => $rows->total() === 1 && $rows->first()->student_number === 'FILTER-0')
            ->assertSee('year_level=3&amp;section=F1', false);
        $this->get('/fines?year_level=2')->assertViewHas('fines', fn ($rows) => $rows->total() === 1);
        $this->get('/fines?section=F1')->assertViewHas('fines', fn ($rows) => $rows->total() === 2);
        $this->getJson('/fines?year_level=5')->assertUnprocessable();
        $this->actingAs($this->treasurer())->get('/fines?year_level=2&section=F1')
            ->assertViewHas('fines', fn ($rows) => $rows->total() === 0);
    }

    public function test_dedicated_history_page_filters_records_and_actions_without_expanding_homeroom_scope(): void
    {
        $society = $this->treasurer('society_treasurer');
        $own = $this->student('TRACE-OWN', 3, 'F1');
        $outside = $this->student('TRACE-OUTSIDE', 3, 'F2');
        $save = app(SaveFine::class);
        $fine = $save->execute($society, $this->payload($own->student_number));
        $save->execute($society, [...$this->payload($own->student_number), 'status' => 'paid'], $fine);
        $otherFine = $save->execute($society, $this->payload($outside->student_number));
        $this->actingAs($society)->get('/fines/history?fine_id='.$fine->id.'&movement=fine.updated')->assertOk()
            ->assertViewHas('section', 'history')->assertViewHas('activity', true)
            ->assertViewHas('movements', fn ($rows) => $rows->total() === 1 && $rows->first()->subject_id === $fine->id)
            ->assertSee('Date &amp; time', false)->assertSee('Recorded by')->assertSee('Status:')->assertSee('Paid')
            ->assertSee('aria-current="page"', false);
        $this->get('/fines/history?view=current')->assertOk()->assertViewHas('activity', true);
        $this->get('/fines')->assertOk()->assertSee('/fines/history?fine_id='.$fine->id, false);
        $this->getJson('/fines/history?fine_id=-1')->assertUnprocessable();
        $this->getJson('/fines/history?movement=account.provisioned')->assertUnprocessable();
        $this->actingAs($this->treasurer())->get('/fines/history')->assertOk()
            ->assertSee('TRACE-OWN')->assertDontSee('TRACE-OUTSIDE')
            ->assertViewHas('movements', fn ($rows) => $rows->total() === 2);
        $this->get('/fines/history?fine_id='.$otherFine->id)->assertOk()
            ->assertViewHas('movements', fn ($rows) => $rows->total() === 0);
        $this->actingAs($this->treasurer('student'))->get('/fines/history')->assertForbidden();
        auth()->logout();
        $this->get('/fines/history')->assertRedirect('/login');
    }

    public function test_movements_capture_all_edits_and_both_treasurers_see_only_authorized_fine_history(): void
    {
        $society = $this->treasurer('society_treasurer');
        $home = $this->treasurer();
        $student = $this->student('MOVEMENT-OWN', 3, 'F1');
        $outside = $this->student('MOVEMENT-OUTSIDE', 3, 'F2');
        $save = app(SaveFine::class);
        $fine = $save->execute($home, $this->payload($student->student_number));
        foreach (['paid', 'waived', 'unpaid'] as $status) {
            $fine = $save->execute($society, [...$this->payload($student->student_number), 'amount' => '30.00', 'status' => $status, 'reference' => 'RECEIPT-SYN', 'notes' => '<b>Recorded proof</b>'], $fine);
        }
        $audit = DB::table('audit_logs')->where('action', 'fine.updated')->orderBy('id')->first();
        $metadata = json_decode($audit->metadata, true);
        $this->assertSame('25.00', $metadata['before']['amount']);
        $this->assertSame('30.00', $metadata['after']['amount']);
        $this->assertSame('unpaid', $metadata['before']['status']);
        $this->assertSame('paid', $metadata['after']['status']);
        $this->assertSame('RECEIPT-SYN', $metadata['after']['reference']);
        $this->assertSame('Recorded proof', $metadata['after']['notes']);
        $this->assertSame('society_treasurer', $metadata['actor_role']);
        $save->execute($society, $this->payload($outside->student_number));
        $this->actingAs($home)->get('/fines?view=activity')->assertOk()->assertSee('Movement history')
            ->assertSee('RECEIPT-SYN')->assertSee('Recorded proof')->assertDontSee('MOVEMENT-OUTSIDE')
            ->assertViewHas('movements', fn ($rows) => $rows->total() === 4);
        $this->actingAs($society)->get('/fines?view=activity')->assertOk()
            ->assertViewHas('movements', fn ($rows) => $rows->total() === 5);
        $this->get('/fines?view=activity&year_level=3&section=F2')->assertOk()
            ->assertViewHas('movements', fn ($rows) => $rows->total() === 1);
        $this->get('/fines?view=activity&q=MOVEMENT-OWN')->assertViewHas('movements', fn ($rows) => $rows->total() === 4);
        // Moving an outside fine into the class must not expose its previous private details.
        $outsideFine = Fine::where('student_id', $outside->id)->sole();
        $save->execute($society, $this->payload($student->student_number), $outsideFine);
        $this->actingAs($home)->get('/fines?view=activity')->assertOk()
            ->assertViewHas('movements', fn ($rows) => $rows->total() === 4);
        $this->actingAs($this->treasurer('student'))->get('/fines?view=activity')->assertForbidden();
    }

    public function test_legacy_movement_and_pagination_remain_read_only_and_scoped(): void
    {
        $society = $this->treasurer('society_treasurer');
        $student = $this->student('LEGACY-MOVE', 3, 'F1');
        $fine = app(SaveFine::class)->execute($society, $this->payload($student->student_number));
        DB::table('audit_logs')->where('subject_type', 'fine')->update(['metadata' => json_encode(['student_id' => $student->id, 'amount' => '25.00', 'status' => 'unpaid'])]);
        $this->actingAs($this->treasurer())->get('/fines?view=activity')->assertOk()->assertSee('Legacy entry');
        for ($i = 0; $i < 21; $i++) {
            app(SaveFine::class)->execute($society, $this->payload($student->student_number), $fine);
        }
        $this->get('/fines?view=activity&section=F1&year_level=3&page=2')->assertOk()
            ->assertViewHas('movements', fn ($rows) => $rows->total() === 22 && $rows->count() === 2)
            ->assertSee('view=activity', false)->assertSee('section=F1', false);
    }

    public function test_homeroom_reads_totals_selectors_search_and_edit_are_scoped(): void
    {
        $society = $this->treasurer('society_treasurer');
        foreach ([[3, 'F1'], [3, 'F2'], [2, 'F1']] as $index => [$year, $section]) {
            $student = $this->student('SCOPE-'.$index, $year, $section);
            app(SaveFine::class)->execute($society, $this->payload($student->student_number));
        }
        $home = $this->treasurer();
        $this->actingAs($home)->get('/fines')->assertOk()->assertSee('Homeroom treasurer')
            ->assertSee('Year 3')->assertSee('SCOPE-0')->assertDontSee('SCOPE-1')->assertDontSee('SCOPE-2')
            ->assertViewHas('summary', fn ($totals) => $totals['unpaid_total'] === '25.00' && $totals['unpaid_students'] === 1)
            ->assertViewHas('students', fn ($rows) => $rows->count() === 1);
        $outside = Fine::whereHas('student', fn ($q) => $q->where('student_number', 'SCOPE-1'))->sole();
        $this->get('/fines?q=SCOPE-1')->assertViewHas('fines', fn ($rows) => $rows->total() === 0);
        $this->get('/fines?edit='.$outside->id)->assertNotFound();
        $this->put('/fines/'.$outside->id, $this->payload('SCOPE-0'))->assertNotFound();
        $this->postJson('/fines', $this->payload('SCOPE-1'))->assertUnprocessable()->assertJsonValidationErrors('student_number');
        $own = Fine::where('id', '!=', $outside->id)->orderBy('id')->first();
        $this->putJson('/fines/'.$own->id, $this->payload('SCOPE-2'))->assertUnprocessable();
        $this->post('/fines', $this->payload('SCOPE-0'))->assertRedirect('/fines');
        $this->actingAs($society)->get('/fines')->assertOk()->assertSee('SCOPE-0')->assertSee('SCOPE-1')->assertSee('SCOPE-2');
    }

    public function test_missing_homeroom_assignment_fails_closed(): void
    {
        $home = $this->treasurer();
        $home->forceFill(['fines_section' => null])->save();
        $student = $this->student('SCOPE-EMPTY', 3, 'F1');
        $this->assertSame(0, app(FineAccess::class)->students($home)->count());
        $response = $this->actingAs($home)->get('/fines?create=1')->assertOk()
            ->assertSee('No students in your assigned class')
            ->assertSee('Ask a super admin to check the class assignment and student records.');
        $document = new \DOMDocument;
        @$document->loadHTML($response->getContent());
        $xpath = new \DOMXPath($document);
        $this->assertSame(1, $xpath->query('//select[@name="student_number" and @disabled]')->length);
        $this->assertSame(1, $xpath->query('//form[@data-fine-form]//button[@type="submit" and @disabled]')->length);
        $this->actingAs($home)->postJson('/fines', $this->payload($student->student_number))->assertUnprocessable();
    }

    public function test_homeroom_dropdown_preserves_selection_and_never_offers_other_classes(): void
    {
        $first = $this->student('SELECT-3F1-A', 3, 'F1');
        $second = $this->student('SELECT-3F1-B', 3, 'F1');
        $first->user->forceFill(['name' => 'Synthetic <Student> & Family'])->save();
        foreach ([['SELECT-2F1', 2, 'F1'], ['SELECT-3F2', 3, 'F2'], ['SELECT-3F10', 3, 'F10']] as [$number, $year, $section]) {
            $this->student($number, $year, $section);
        }
        $this->actingAs($this->treasurer());
        $response = $this->get('/fines?create=1&q=no-matching-fines')->assertOk()
            ->assertSee('Only students in Year 3, Section F1 are listed.')
            ->assertDontSee('SELECT-2F1')->assertDontSee('SELECT-3F2')->assertDontSee('SELECT-3F10');
        $document = new \DOMDocument;
        @$document->loadHTML($response->getContent());
        $xpath = new \DOMXPath($document);
        $options = $xpath->query('//select[@name="student_number"]/option[@data-name]');
        $this->assertSame(2, $options->length);
        $this->assertSame('SELECT-3F1-A', $options->item(0)->getAttribute('value'));
        $this->assertSame('SELECT-3F1-A — Synthetic <Student> & Family', $options->item(0)->textContent);
        $this->assertSame(0, $xpath->query('//input[@name="student_number"]')->length);

        $this->from('/fines?create=1')->post('/fines', [...$this->payload($second->student_number), 'amount' => '0'])
            ->assertSessionHasErrors('amount');
        $response = $this->get('/fines?create=1')->assertOk();
        @$document->loadHTML($response->getContent());
        $xpath = new \DOMXPath($document);
        $this->assertSame('SELECT-3F1-B', $xpath->query('//select[@name="student_number"]/option[@selected]')->item(0)?->getAttribute('value'));
        $this->post('/fines', $this->payload($second->student_number))->assertRedirect('/fines');
        $fine = Fine::sole();
        $response = $this->get('/fines?edit='.$fine->id)->assertOk();
        @$document->loadHTML($response->getContent());
        $xpath = new \DOMXPath($document);
        $this->assertSame('SELECT-3F1-B', $xpath->query('//select[@name="student_number"]/option[@selected]')->item(0)?->getAttribute('value'));

        $second->update(['year_level' => 2]);
        $this->postJson('/fines', $this->payload($second->student_number))->assertUnprocessable()
            ->assertJsonValidationErrors('student_number')->assertJsonPath('errors.student_number.0', 'Select a student from your assigned year and section.');
        $this->assertDatabaseCount('fines', 1);
    }

    public function test_homeroom_history_does_not_expose_college_reset_totals_or_other_sections(): void
    {
        $society = $this->treasurer('society_treasurer');
        foreach ([[3, 'F1'], [3, 'F2']] as $index => [$year, $section]) {
            $student = $this->student('ARCHIVE-'.$index, $year, $section);
            app(SaveFine::class)->execute($society, $this->payload($student->student_number));
        }
        $reset = FineReset::create(['request_key' => 'scope-reset', 'academic_year' => '2026-2027', 'semester' => 'First', 'semester_key' => 'first', 'unpaid_handling' => 'archive_all', 'reason' => 'Private reset reason', 'created_by' => $society->id, 'fines_count' => 2, 'amount_total' => 50, 'unpaid_total' => 50, 'closed_at' => now()]);
        Fine::query()->update(['fine_reset_id' => $reset->id]);
        $empty = $reset->replicate();
        $empty->forceFill(['request_key' => 'empty-reset', 'semester' => 'Second', 'semester_key' => 'second', 'fines_count' => 0, 'amount_total' => 0, 'unpaid_total' => 0])->save();
        $this->actingAs($this->treasurer())->get('/fines?view=history&semester='.$reset->id)->assertOk()
            ->assertSee('ARCHIVE-0')->assertDontSee('ARCHIVE-1')->assertDontSee('Private reset reason')
            ->assertViewHas('selectedPeriod', null)->assertViewHas('fines', fn ($rows) => $rows->total() === 1)
            ->assertViewHas('periods', fn ($rows) => $rows->count() === 1);
        $this->actingAs($society)->get('/fines?view=history')->assertViewHas('periods', fn ($rows) => $rows->count() === 2);
    }

    public function test_only_super_admin_provisions_both_roles_with_validated_scope_and_audits(): void
    {
        $data = ['name' => 'Synthetic treasurer', 'email' => 'scope@example.test', 'role' => 'homeroom_treasurer', 'password' => 'SecurePass123456', 'password_confirmation' => 'SecurePass123456'];
        foreach (['admin', 'society_treasurer', 'homeroom_treasurer', 'student'] as $role) {
            $this->actingAs($this->treasurer($role))->post('/super-admin/accounts', $data)->assertForbidden();
        }
        $this->actingAs($this->treasurer('super_admin'))->post('/super-admin/accounts', $data)->assertSessionHasErrors(['fines_year_level', 'fines_section']);
        $this->post('/super-admin/accounts', $data + ['fines_year_level' => 5, 'fines_section' => 'F1'])->assertSessionHasErrors('fines_year_level');
        $this->post('/super-admin/accounts', $data + ['fines_year_level' => 3, 'fines_section' => ' F1 '])->assertRedirect('/super-admin/accounts');
        $this->assertDatabaseHas('users', ['email' => 'scope@example.test', 'role' => 'homeroom_treasurer', 'fines_year_level' => 3, 'fines_section' => 'F1']);
        $this->assertDatabaseHas('audit_logs', ['action' => 'staff.created']);
        foreach (['society_treasurer', 'homeroom_treasurer'] as $role) {
            $this->actingAs($this->treasurer($role));
            foreach (['/cp', '/student/grades', '/super-admin/approvals', '/super-admin/accounts'] as $url) {
                $this->get($url)->assertForbidden();
            }
            $this->get('/fines/settings')->assertOk();
        }
    }

    public function test_homeroom_seed_preserves_password_status_and_scope_on_repeat(): void
    {
        config(['staff_accounts' => [
            'admin' => [], 'super_admin' => [], 'society_treasurer' => [],
            'homeroom_treasurer' => ['name' => 'Demo homeroom', 'email' => 'seed-home@example.test', 'password' => 'SecurePass123456', 'fines_year_level' => 3, 'fines_section' => 'F1'],
        ]]);
        $this->seed(StaffAccountSeeder::class);
        User::sole()->forceFill(['active' => false])->save();
        config(['staff_accounts.homeroom_treasurer.password' => 'ChangedPass123456', 'staff_accounts.homeroom_treasurer.fines_section' => 'F2']);
        $this->seed(StaffAccountSeeder::class);
        $this->assertDatabaseCount('users', 1);
        $this->assertTrue(Hash::check('SecurePass123456', User::sole()->password));
        $this->assertFalse(User::sole()->active);
        $this->assertSame('F1', User::sole()->fines_section);
    }

    public function test_upgrade_preserves_legacy_account_credentials_and_rollback_refuses_live_treasurers(): void
    {
        $migration = require database_path('migrations/2026_11_03_000001_split_fines_treasurer_roles.php');
        $migration->down();
        $legacy = User::factory()->create(['role' => 'fines', 'active' => false]);
        $hash = $legacy->password;
        $migration->up();
        $this->assertSame('society_treasurer', $legacy->fresh()->role);
        $this->assertSame($hash, $legacy->fresh()->password);
        $this->assertFalse($legacy->fresh()->active);
        $this->expectException(\RuntimeException::class);
        $this->expectExceptionMessage('Resolve treasurer accounts before rollback.');
        $migration->down();
    }
}
