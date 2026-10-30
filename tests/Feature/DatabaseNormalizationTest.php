<?php

namespace Tests\Feature;

use App\Domain\Academics\AcademicProgram;
use App\Domain\Academics\Student;
use App\Models\User;
use App\Services\Administration\AdministrationQueries;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\DatabaseMigrations;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class DatabaseNormalizationTest extends TestCase
{
    use DatabaseMigrations;

    public function test_upgrade_preserves_existing_program_labels_and_rollback_restores_them(): void
    {
        $migration = require database_path('migrations/2026_10_30_000001_normalize_student_programs.php');
        $indexes = require database_path('migrations/2026_10_30_000003_index_academic_relationships.php');
        $indexes->down();
        $migration->down();
        $expected = ['Synthetic program', 'Synthetic program', 'synthetic program', null, '', 'Synthetic program '];
        foreach ($expected as $index => $label) {
            DB::table('students')->insert(['user_id' => User::factory()->create()->id, 'student_number' => 'SYN-'.$index, 'program' => $label]);
        }
        $migration->up();
        $indexes->up();
        $this->assertFalse(Schema::hasColumn('students', 'program'));
        $this->assertSame(4, AcademicProgram::count());
        $this->assertSame($expected, Student::orderBy('id')->get()->map(fn ($student) => $student->program)->all());
        $ids = DB::table('students')->orderBy('id')->pluck('program_id');
        $this->assertSame($ids[0], $ids[1]);
        $this->assertNotSame($ids[0], $ids[2]);

        $indexes->down();
        $migration->down();
        $this->assertSame($expected, DB::table('students')->orderBy('id')->pluck('program')->all());
        $migration->up(); // Keep migration rollback ordering intact for teardown.
        $indexes->up();
    }

    public function test_profile_and_directory_keep_their_program_label_contract(): void
    {
        $student = Student::create(['user_id' => User::factory()->create()->id, 'student_number' => 'SYN-DTO', 'program' => 'Synthetic catalog label']);
        $this->assertSame(['program' => 'Synthetic catalog label'], $student->fresh()->only('program'));
        $this->actingAs(User::factory()->create(['role' => 'super_admin', 'active' => true]));
        $rows = app(AdministrationQueries::class)->students(Request::create('/super-admin/students'))['students'];
        $this->assertSame('Synthetic catalog label', $rows->items()[0]->program);
        $student->program = null;
        $student->save();
        $this->assertNull($student->fresh()->program_id);
        $this->assertNull($student->fresh()->program);
    }

    public function test_program_foreign_key_rejects_orphans_and_prevents_deleting_a_referenced_program(): void
    {
        $student = Student::create(['user_id' => User::factory()->create()->id, 'student_number' => 'SYN-FK', 'program' => 'Synthetic referenced program']);
        try {
            AcademicProgram::whereKey($student->program_id)->delete();
            $this->fail('A referenced program must not be deleted.');
        } catch (QueryException) {
            $this->assertDatabaseHas('academic_programs', ['id' => $student->program_id]);
        }
        $this->expectException(QueryException::class);
        DB::table('students')->where('id', $student->id)->update(['program_id' => 999999]);
    }

    public function test_sessions_retain_guest_access_when_their_user_is_deleted(): void
    {
        $migration = require database_path('migrations/2026_10_30_000002_link_sessions_to_users.php');
        $migration->down();
        DB::table('sessions')->insert(['id' => 'synthetic-legacy-orphan', 'user_id' => 999999, 'payload' => 'retained', 'last_activity' => time()]);
        $migration->up();
        $this->assertDatabaseHas('sessions', ['id' => 'synthetic-legacy-orphan', 'user_id' => null, 'payload' => 'retained']);
        $user = User::factory()->create();
        DB::table('sessions')->insert(['id' => 'synthetic-session', 'user_id' => $user->id, 'payload' => '', 'last_activity' => time()]);
        $user->delete();
        $this->assertDatabaseHas('sessions', ['id' => 'synthetic-session', 'user_id' => null]);
        $this->expectException(QueryException::class);
        DB::table('sessions')->insert(['id' => 'synthetic-orphan', 'user_id' => 999999, 'payload' => '', 'last_activity' => time()]);
    }

    public function test_academic_relationships_have_leading_indexes_without_duplicate_lookup_indexes(): void
    {
        foreach (['students' => 'program_id', 'subject_offerings' => 'academic_term_id', 'enrollments' => 'subject_offering_id', 'grades' => 'updated_by', 'grade_revisions' => 'grade_id', 'fines' => 'updated_by'] as $table => $column) {
            $indexes = collect(Schema::getIndexes($table))->filter(fn ($index) => ($index['columns'][0] ?? null) === $column);
            $this->assertCount(1, $indexes, $table.'.'.$column);
        }
    }
}
