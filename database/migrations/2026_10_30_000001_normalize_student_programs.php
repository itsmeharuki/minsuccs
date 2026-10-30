<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('academic_programs', function (Blueprint $table) {
            $table->id();
            $name = $table->string('name')->unique();
            // NO PAD preserves case and trailing spaces, matching SQLite labels.
            if (in_array(DB::getDriverName(), ['mysql', 'mariadb'], true)) {
                $name->collation('utf8mb4_0900_bin');
            }
            $table->timestamps();
        });
        Schema::table('students', function (Blueprint $table) {
            $table->foreignId('program_id')->nullable()->constrained('academic_programs')->restrictOnDelete();
        });

        DB::table('students')->whereNotNull('program')->orderBy('id')->chunkById(500, function ($students) {
            foreach ($students as $student) {
                DB::table('academic_programs')->insertOrIgnore(['name' => $student->program, 'created_at' => now(), 'updated_at' => now()]);
                $programId = DB::table('academic_programs')->where('name', $student->program)->value('id');
                if (! $programId) {
                    throw new RuntimeException('A student program could not be preserved; legacy column retained.');
                }
                DB::table('students')->where('id', $student->id)->update(['program_id' => $programId]);
            }
        });
        if (DB::table('students')->whereNotNull('program')->whereNull('program_id')->exists()) {
            throw new RuntimeException('Unmapped student programs exist; legacy column retained.');
        }
        Schema::table('students', fn (Blueprint $table) => $table->dropColumn('program'));
    }

    public function down(): void
    {
        Schema::table('students', fn (Blueprint $table) => $table->string('program')->nullable());
        DB::table('students')->whereNotNull('program_id')->orderBy('id')->chunkById(500, function ($students) {
            foreach ($students as $student) {
                $name = DB::table('academic_programs')->where('id', $student->program_id)->value('name');
                DB::table('students')->where('id', $student->id)->update(['program' => $name]);
            }
        });
        Schema::table('students', fn (Blueprint $table) => $table->dropConstrainedForeignId('program_id'));
        Schema::drop('academic_programs');
    }
};
