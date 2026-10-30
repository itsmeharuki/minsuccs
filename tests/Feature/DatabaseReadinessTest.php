<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\Identity\ProvisionStaffAccount;
use Database\Seeders\StaffAccountSeeder;
use Illuminate\Foundation\Testing\DatabaseMigrations;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use RuntimeException;
use Tests\TestCase;

class DatabaseReadinessTest extends TestCase
{
    use DatabaseMigrations;

    public function test_complete_schema_passes_the_read_only_check(): void
    {
        $this->artisan('ccs:check')->expectsOutputToContain('Database schema ready')->assertExitCode(0);
        $this->assertDatabaseCount('users', 0);
    }

    public function test_missing_unique_key_is_reported_even_when_all_tables_exist(): void
    {
        Schema::table('academic_programs', fn ($table) => $table->dropUnique(['name']));
        try {
            $this->artisan('ccs:check')->expectsOutputToContain('Missing unique key: academic_programs.(name)')->assertExitCode(1);
        } finally {
            Schema::table('academic_programs', fn ($table) => $table->unique('name'));
        }
    }

    public function test_missing_foreign_key_is_reported_even_when_its_column_exists(): void
    {
        Schema::table('sessions', fn ($table) => $table->dropForeign(['user_id']));
        try {
            $this->artisan('ccs:check')->expectsOutputToContain('Missing relationship: sessions.user_id -> users.id')->assertExitCode(1);
        } finally {
            Schema::table('sessions', fn ($table) => $table->foreign('user_id')->references('id')->on('users')->nullOnDelete());
        }
    }

    public function test_missing_fines_table_is_reported_before_accounts_are_provisioned(): void
    {
        Schema::drop('fines');
        $this->artisan('ccs:check')->expectsOutputToContain('Missing table: fines')->assertExitCode(1);
        try {
            app(ProvisionStaffAccount::class)->handle(['name' => 'Synthetic bootstrap', 'email' => 'readiness@example.test', 'role' => 'admin', 'password' => 'SecurePass123456']);
            $this->fail('Provisioning must refuse an incomplete module schema.');
        } catch (RuntimeException $exception) {
            $this->assertStringContainsString('php artisan migrate', $exception->getMessage());
        }
        $this->assertDatabaseCount('users', 0);
        $this->assertDatabaseCount('audit_logs', 0);
    }

    public function test_pending_migration_is_reported_even_when_its_table_exists(): void
    {
        $record = DB::table('migrations')->where('migration', '2026_10_27_000001_create_fines_table')->first();
        DB::table('migrations')->where('id', $record->id)->delete();
        try {
            $this->artisan('ccs:check')->expectsOutputToContain('Pending migration: 2026_10_27_000001_create_fines_table')->assertExitCode(1);
            $this->assertTrue(Schema::hasTable('fines'));
        } finally {
            // Preserve rollback dependency ordering in the isolated MySQL test schema.
            DB::table('migrations')->insert((array) $record);
        }
    }

    public function test_cli_refuses_account_creation_before_questions_on_incomplete_schema(): void
    {
        Schema::drop('fines');
        $this->artisan('ccs:create-account')->expectsOutputToContain('Database setup is incomplete')->assertExitCode(1);
        $this->assertDatabaseCount('users', 0);
    }

    public function test_seeder_also_refuses_incomplete_schema_without_resetting_existing_accounts(): void
    {
        $user = User::factory()->create(['role' => 'admin', 'active' => true]);
        $passwordHash = $user->password;
        Schema::drop('fines');
        try {
            app(StaffAccountSeeder::class)->run();
            $this->fail('Seeder must report missing module schema.');
        } catch (RuntimeException $exception) {
            $this->assertStringContainsString('Missing table: fines', $exception->getMessage());
        }
        $this->assertSame($passwordHash, $user->fresh()->password);
        $this->assertDatabaseCount('users', 1);
    }
}
