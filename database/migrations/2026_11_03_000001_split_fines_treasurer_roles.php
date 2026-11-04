<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->enum('role', ['student', 'admin', 'super_admin', 'fines', 'society_treasurer', 'homeroom_treasurer'])->default('student')->change();
            $table->unsignedTinyInteger('fines_year_level')->nullable();
            $table->string('fines_section', 64)->nullable();
        });
        DB::table('users')->where('role', 'fines')->update(['role' => 'society_treasurer']);
        Schema::table('users', function (Blueprint $table) {
            $table->enum('role', ['student', 'admin', 'super_admin', 'society_treasurer', 'homeroom_treasurer'])->default('student')->change();
        });
        Schema::table('students', fn (Blueprint $table) => $table->index(['year_level', 'section'], 'students_fines_scope_index'));
    }

    public function down(): void
    {
        if (DB::table('users')->whereIn('role', ['society_treasurer', 'homeroom_treasurer'])->exists()) {
            throw new RuntimeException('Resolve treasurer accounts before rollback. No account or scope was changed.');
        }
        Schema::table('students', fn (Blueprint $table) => $table->dropIndex('students_fines_scope_index'));
        Schema::table('users', function (Blueprint $table) {
            $table->enum('role', ['student', 'admin', 'super_admin', 'fines'])->default('student')->change();
            $table->dropColumn(['fines_year_level', 'fines_section']);
        });
    }
};
