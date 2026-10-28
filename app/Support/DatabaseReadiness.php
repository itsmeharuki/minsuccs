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
            'users', 'students', 'student_registrations', 'fines', 'academic_terms',
            'subjects', 'subject_offerings', 'enrollments', 'grades', 'grade_revisions',
            'audit_logs', 'editorial_records', 'sessions', 'password_reset_tokens',
            'jobs', 'failed_jobs', 'cache', 'cache_locks', 'role_user', 'group_user', 'webauthn',
        ];
        foreach ($tables as $table) {
            if (! Schema::hasTable($table)) {
                $issues[] = 'Missing table: '.$table;
            }
        }
        foreach ([
            'users' => ['role', 'active', 'avatar', 'approval_status', 'email_verified_at', 'reviewed_by', 'reviewed_at', 'rejection_reason', 'cms_admin_slot'],
            'students' => ['user_id', 'student_number', 'year_level', 'section'],
            'fines' => ['student_id', 'violation', 'amount', 'issued_on', 'status', 'settled_on', 'reference', 'notes', 'source', 'updated_by'],
        ] as $table => $columns) {
            if (! Schema::hasTable($table)) {
                continue;
            }
            foreach (array_diff($columns, Schema::getColumnListing($table)) as $column) {
                $issues[] = 'Missing column: '.$table.'.'.$column;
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
