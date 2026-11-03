<?php

namespace App\Support;

use Illuminate\Support\Facades\Schema;
use RuntimeException;

/** Read-only preflight for the database shared by all application modules. */
final class DatabaseReadiness
{
    public function issues(): array
    {
        $issues = [];
        $migrator = app('migrator');
        if (! $migrator->repositoryExists()) {
            return ['The migrations table is missing.'];
        }
        $files = $migrator->getMigrationFiles(database_path('migrations'));
        foreach (array_diff(array_keys($files), $migrator->getRepository()->getRan()) as $migration) {
            $issues[] = 'Pending migration: '.$migration;
        }
        $tables = [
            'users', 'students', 'academic_programs', 'student_registrations', 'fines', 'academic_terms',
            'subjects', 'subject_offerings', 'enrollments', 'grades', 'grade_revisions',
            'audit_logs', 'editorial_records', 'sessions', 'password_reset_tokens', 'fine_resets',
            'jobs', 'failed_jobs', 'cache', 'cache_locks', 'role_user', 'group_user', 'webauthn',
        ];
        foreach ($tables as $table) {
            if (! Schema::hasTable($table)) {
                $issues[] = 'Missing table: '.$table;
            }
        }
        foreach ([
            'users' => ['role', 'active', 'avatar', 'approval_status', 'email_verified_at', 'reviewed_by', 'reviewed_at', 'rejection_reason', 'cms_admin_slot', 'fines_year_level', 'fines_section'],
            'students' => ['user_id', 'student_number', 'program_id', 'year_level', 'section'],
            'academic_programs' => ['name'],
            'fines' => ['student_id', 'violation', 'amount', 'issued_on', 'status', 'settled_on', 'reference', 'notes', 'source', 'updated_by', 'fine_reset_id'],
            'fine_resets' => ['request_key', 'academic_year', 'semester', 'semester_key', 'unpaid_handling', 'reason', 'created_by', 'fines_count', 'amount_total', 'unpaid_total', 'closed_at'],
        ] as $table => $columns) {
            if (! Schema::hasTable($table)) {
                continue;
            }
            foreach (array_diff($columns, Schema::getColumnListing($table)) as $column) {
                $issues[] = 'Missing column: '.$table.'.'.$column;
            }
        }

        foreach ([
            'students' => ['user_id' => 'users', 'program_id' => 'academic_programs'],
            'sessions' => ['user_id' => 'users'],
            'subject_offerings' => ['subject_id' => 'subjects', 'academic_term_id' => 'academic_terms'],
            'enrollments' => ['student_id' => 'students', 'subject_offering_id' => 'subject_offerings'],
            'grades' => ['enrollment_id' => 'enrollments', 'updated_by' => 'users'],
            'grade_revisions' => ['grade_id' => 'grades', 'actor_id' => 'users'],
            'fines' => ['student_id' => 'students', 'updated_by' => 'users', 'fine_reset_id' => 'fine_resets'],
            'fine_resets' => ['created_by' => 'users'],
        ] as $table => $references) {
            if (! Schema::hasTable($table)) {
                continue;
            }
            $foreignKeys = Schema::getForeignKeys($table);
            $lookupIndexes = Schema::getIndexes($table);
            foreach ($references as $column => $target) {
                if (! collect($foreignKeys)->contains(fn ($key) => $key['columns'] === [$column] && $key['foreign_table'] === $target && $key['foreign_columns'] === ['id'])) {
                    $issues[] = "Missing relationship: {$table}.{$column} -> {$target}.id";
                }
                if (! collect($lookupIndexes)->contains(fn ($index) => ($index['columns'][0] ?? null) === $column)) {
                    $issues[] = "Missing lookup index: {$table}.{$column}";
                }
            }
        }
        foreach ([
            'users' => [['email'], ['cms_admin_slot']],
            'students' => [['user_id'], ['student_number']],
            'academic_programs' => [['name']],
            'academic_terms' => [['academic_year', 'name']],
            'subjects' => [['code']],
            'subject_offerings' => [['subject_id', 'academic_term_id', 'section']],
            'enrollments' => [['student_id', 'subject_offering_id']],
            'grades' => [['enrollment_id']],
            'fine_resets' => [['request_key'], ['academic_year', 'semester_key']],
        ] as $table => $keys) {
            if (! Schema::hasTable($table)) {
                continue;
            }
            $indexes = Schema::getIndexes($table);
            foreach ($keys as $columns) {
                if (! collect($indexes)->contains(fn ($index) => $index['unique'] && $index['columns'] === $columns)) {
                    $issues[] = 'Missing unique key: '.$table.'.('.implode(', ', $columns).')';
                }
            }
        }

        return $issues;
    }

    public function assertReady(): void
    {
        if ($issues = $this->issues()) {
            throw new RuntimeException('Database setup is incomplete. Run php artisan migrate before provisioning accounts. '.implode(' ', $issues));
        }
    }
}
