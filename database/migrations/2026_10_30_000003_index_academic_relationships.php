<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private array $lookups = [
        'students' => ['program_id'],
        'subject_offerings' => ['academic_term_id'],
        'enrollments' => ['subject_offering_id'],
        'grades' => ['updated_by'],
        'grade_revisions' => ['grade_id', 'actor_id'],
        'fines' => ['updated_by'],
    ];

    public function up(): void
    {
        foreach ($this->lookups as $table => $columns) {
            foreach ($columns as $column) {
                // MySQL already indexes many FKs; SQLite does not do so.
                if (! collect(Schema::getIndexes($table))->contains(fn ($index) => ($index['columns'][0] ?? null) === $column)) {
                    Schema::table($table, fn (Blueprint $blueprint) => $blueprint->index($column, $table.'_'.$column.'_lookup'));
                }
            }
        }
    }

    public function down(): void
    {
        foreach ($this->lookups as $table => $columns) {
            foreach ($columns as $column) {
                $name = $table.'_'.$column.'_lookup';
                if (collect(Schema::getIndexes($table))->contains('name', $name)) {
                    Schema::table($table, fn (Blueprint $blueprint) => $blueprint->dropIndex($name));
                }
            }
        }
    }
};
