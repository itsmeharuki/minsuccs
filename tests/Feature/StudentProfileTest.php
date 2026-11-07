<?php

namespace Tests\Feature;

use App\Domain\Academics\Student;
use App\Domain\Fines\Fine;
use App\Domain\Fines\FineAccess;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class StudentProfileTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
    }

    public function test_profile_editor_prefills_saved_details_and_legacy_display_names_without_writing(): void
    {
        $owner = User::factory()->create(['role' => 'student', 'active' => true, 'name' => 'Juan Carlos Dela Cruz', 'first_name' => null, 'middle_name' => null, 'last_name' => null]);
        Student::create(['user_id' => $owner->id, 'student_number' => 'SYN-PREFILL', 'year_level' => 3, 'section' => 'BSIT-A']);
        $this->actingAs($owner)->get('/student/profile')->assertInertia(fn ($page) => $page
            ->where('profileEdit.first_name', 'Juan Carlos Dela')
            ->where('profileEdit.last_name', 'Cruz')
            ->where('profileEdit.year_level', 3)
            ->where('profileEdit.section', 'BSIT-A'));
        $this->assertNull($owner->fresh()->first_name);
        $owner->forceFill(['first_name' => 'Juan Carlos', 'middle_name' => 'Santos', 'last_name' => 'Dela Cruz'])->save();
        $this->get('/student/profile')->assertInertia(fn ($page) => $page
            ->where('profileEdit.first_name', 'Juan Carlos')
            ->where('profileEdit.middle_name', 'Santos')
            ->where('profileEdit.last_name', 'Dela Cruz')
            ->where('profileEdit.year_level', 3)
            ->where('profileEdit.section', 'BSIT-A'));
        $this->assertDatabaseMissing('audit_logs', ['action' => 'student.profile_updated']);
    }

    public function test_student_updates_only_own_names_and_records_an_audit(): void
    {
        $owner = User::factory()->create(['role' => 'student', 'active' => true]);
        $other = User::factory()->create(['name' => 'Other Student']);
        Student::create(['user_id' => $owner->id, 'student_number' => 'SYN-OWN', 'year_level' => 3, 'section' => 'A']);
        $this->actingAs($owner)->put('/student/profile', ['first_name' => ' Synthetic ', 'middle_name' => '', 'last_name' => ' Updated '])->assertRedirect('/student/profile');
        $this->assertSame('Synthetic Updated', $owner->fresh()->name);
        $this->assertSame('Synthetic', $owner->fresh()->first_name);
        $this->assertSame('Other Student', $other->fresh()->name);
        $this->assertDatabaseHas('students', ['user_id' => $owner->id, 'student_number' => 'SYN-OWN', 'year_level' => 3, 'section' => 'A']);
        $this->assertDatabaseHas('audit_logs', ['actor_id' => $owner->id, 'action' => 'student.profile_updated', 'subject_id' => $owner->id]);
        $this->put('/student/profile', ['first_name' => 'Synthetic', 'middle_name' => '', 'last_name' => 'Updated'])->assertRedirect('/student/profile');
        $this->assertSame(1, DB::table('audit_logs')->where('action', 'student.profile_updated')->count());
    }

    public function test_student_cannot_change_email_academic_assignment_or_identity_through_profile(): void
    {
        $owner = User::factory()->create(['role' => 'student', 'active' => true]);
        $original = $owner->name;
        $this->actingAs($owner)->put('/student/profile', ['first_name' => 'Synthetic', 'last_name' => 'Student', 'email' => 'another@minsu.edu.ph', 'student_number' => 'OTHER', 'program' => 'Other', 'year_level' => 1, 'section' => 'B', 'role' => 'super_admin', 'user_id' => 999])->assertSessionHasErrors(['email', 'student_number', 'program', 'role', 'user_id']);
        $this->assertSame($original, $owner->fresh()->name);
        $this->assertSame('student', $owner->fresh()->role);
        $this->assertDatabaseMissing('audit_logs', ['action' => 'student.profile_updated']);
    }

    public function test_student_updates_own_year_and_section_with_audit_and_current_homeroom_scope(): void
    {
        $owner = User::factory()->create(['role' => 'student', 'active' => true]);
        $email = $owner->email;
        $student = Student::create(['user_id' => $owner->id, 'student_number' => 'SYN-OWN', 'program' => 'Original Program', 'year_level' => 2, 'section' => 'A']);
        $other = Student::create(['user_id' => User::factory()->create()->id, 'student_number' => 'SYN-OTHER', 'year_level' => 2, 'section' => 'A']);
        $oldTreasurer = User::factory()->create(['role' => 'homeroom_treasurer', 'active' => true, 'fines_year_level' => 2, 'fines_section' => 'A']);
        $newTreasurer = User::factory()->create(['role' => 'homeroom_treasurer', 'active' => true, 'fines_year_level' => 3, 'fines_section' => 'B']);
        $fine = Fine::create(['student_id' => $student->id, 'violation' => 'Synthetic charge', 'amount' => 25, 'issued_on' => now()->toDateString(), 'status' => 'unpaid', 'source' => 'manual', 'updated_by' => $oldTreasurer->id]);
        $data = ['first_name' => 'Synthetic', 'middle_name' => '', 'last_name' => 'Student', 'year_level' => '3', 'section' => ' B '];
        $this->actingAs($owner)->put('/student/profile', $data)->assertRedirect('/student/profile');
        $this->assertDatabaseHas('students', ['id' => $student->id, 'student_number' => 'SYN-OWN', 'year_level' => 3, 'section' => 'B']);
        $this->assertSame('Original Program', $student->fresh()->program);
        $this->assertSame($email, $owner->fresh()->email);
        $this->assertSame('A', $other->fresh()->section);
        $this->assertSame(2, $other->fresh()->year_level);
        $this->assertSame('25.00', $fine->fresh()->amount);
        $access = app(FineAccess::class);
        $this->assertFalse($access->fines($oldTreasurer)->whereKey($fine->id)->exists());
        $this->assertTrue($access->fines($newTreasurer)->whereKey($fine->id)->exists());
        $audit = DB::table('audit_logs')->where('action', 'student.profile_updated')->first();
        $this->assertEquals(['previous' => ['year_level' => 2, 'section' => 'A'], 'updated' => ['year_level' => 3, 'section' => 'B']], json_decode($audit->metadata, true));
        $this->put('/student/profile', $data)->assertRedirect('/student/profile');
        $this->assertSame(1, DB::table('audit_logs')->where('action', 'student.profile_updated')->count());
    }

    public function test_profile_rejects_invalid_year_and_section_without_partial_changes(): void
    {
        $owner = User::factory()->create(['role' => 'student', 'active' => true]);
        Student::create(['user_id' => $owner->id, 'student_number' => 'SYN-OWN', 'year_level' => 2, 'section' => 'A']);
        $name = $owner->name;
        $this->actingAs($owner)->put('/student/profile', ['first_name' => 'Changed', 'last_name' => 'Student', 'year_level' => 5, 'section' => '<script>'])->assertSessionHasErrors(['year_level', 'section']);
        $this->assertSame($name, $owner->fresh()->name);
        $this->assertDatabaseHas('students', ['user_id' => $owner->id, 'year_level' => 2, 'section' => 'A']);
        $this->assertDatabaseMissing('audit_logs', ['action' => 'student.profile_updated']);
    }

    public function test_profile_rejects_invalid_names_without_saving(): void
    {
        $owner = User::factory()->create(['role' => 'student', 'active' => true]);
        $this->actingAs($owner)->put('/student/profile', ['first_name' => '<script>', 'last_name' => ''])->assertSessionHasErrors(['first_name', 'last_name']);
        $this->assertDatabaseMissing('audit_logs', ['action' => 'student.profile_updated']);
    }

    public function test_guests_staff_and_ineligible_students_cannot_update_student_profiles(): void
    {
        $data = ['first_name' => 'Synthetic', 'last_name' => 'Student'];
        $this->put('/student/profile', $data)->assertRedirect('/login');
        foreach (['admin', 'super_admin', 'society_treasurer', 'homeroom_treasurer'] as $role) {
            $this->actingAs(User::factory()->create(['role' => $role, 'active' => true]))->put('/student/profile', $data)->assertForbidden();
        }
        $this->actingAs(User::factory()->create(['role' => 'student', 'active' => false]))->put('/student/profile', $data)->assertForbidden();
    }
}
