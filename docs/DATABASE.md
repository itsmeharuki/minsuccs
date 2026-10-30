# Database

Runtime target: MySQL 8+; verified local MySQL version is recorded in VERIFICATION.md. Use application-specific database credentials in `.env`; never commit credentials. All tables use migrations.

ADR 024 adds Docker development with a separate SQLite database in a Linux named volume. All migrations run unchanged; WAL, foreign keys and a five-second busy timeout are enabled. Fresh Docker bootstrap generates only the three staff identities and keeps its key/credentials in private persistent storage. No host SQLite file or MySQL dump is copied into the image. See [Docker setup](DOCKER.md).

- users: unique email, password hash, active flag, role enum student/admin/super_admin/fines, first/last/middle names, email verification and approval/reviewer metadata. Public registrations are inactive/pending after OTP verification. Fines staff are Laravel-only accounts and do not occupy the unique CMS-admin slot.
- academic_programs: one unique program label per catalog row. This is the relational academic catalog, separate from public/editorial program pages in Statamic. No institutional program is invented or seeded.
- students: unique user and student number, nullable program_id foreign key, year level and section. Self-reported registration details require administrator review. A shared program name is stored once, while the existing profile/directory DTO still returns its label.
- academic_terms → subject_offerings ← subjects; enrollments uniquely join students/offerings.
- grades: unique enrollment, opaque configurable representation, draft/published state, release timestamp, version and actor. No default scale, GPA or grade authoring endpoint yet.
- grade_revisions: schema reserved for later audited correction workflow; not yet used by writes.
- student_registrations: UUID challenge bound to session, encrypted draft payload, hashed OTP, expiry, attempt count and optional verified user reference. Draft/code cleared on verification; unverified drafts older than 24 hours are prunable.
- editorial_records (legacy migration/rollback source only): UUID, kind, unique kind/slug, escaped plain-text title/summary/body, status/audience, publication/expiry and optional event dates/venue. Contains no academic records.
- audit_logs: actor, action, subject identity, non-sensitive metadata, timestamp. Read-only console.
- Laravel infrastructure tables: sessions, password reset tokens, jobs, cache.

No sample users or grades are seeded. StaffAccountSeeder bootstraps staff only when private environment credentials are supplied; it never resets existing accounts. The generated nullable unique users.cms_admin_slot permits exactly one role=admin, including inactive accounts. Students and super_admin do not occupy the CMS slot. Existing duplicate admins block the additive migration for operator reconciliation; no users are deleted. No destructive reset is part of setup.

## Relationships and ownership

```mermaid
erDiagram
    users ||--o| students : owns
    academic_programs |o--o{ students : groups
    students ||--o{ enrollments : has
    subjects ||--o{ subject_offerings : offered_as
    academic_terms ||--o{ subject_offerings : schedules
    subject_offerings ||--o{ enrollments : accepts
    enrollments ||--o| grades : receives
    grades ||--o{ grade_revisions : records
    students ||--o{ fines : incurs
    users |o--o{ sessions : authenticates
```

| Area | Tables or storage | Purpose |
| --- | --- | --- |
| Identity | users, students, student_registrations, sessions | Accounts, verified registration, student identity and encrypted sessions |
| Academics | academic_programs, academic_terms, subjects, subject_offerings, enrollments, grades, grade_revisions | Shared catalog, relationships and private released grades |
| Finance | fines | Charges linked to students and the responsible staff member |
| CMS identity | role_user, group_user, webauthn | Required native Statamic identity integration |
| Editorial | Statamic content/globals/assets; editorial_records is a legacy adapter source | Public content stays separate from academic records |
| Operations | audit_logs, migrations, password_reset_tokens, jobs, job_batches, failed_jobs, cache, cache_locks | Auditing and framework infrastructure |

The number or alphabetical order of tables in phpMyAdmin is not a normalization defect. Framework/CMS tables are retained under their supported names. Audit revision snapshots, encrypted temporary registration payloads and framework preferences/credentials intentionally use JSON or opaque payloads; they are not competing sources for live student/catalog records.

## Upgrade and integrity checks

The normalization migration backfills shared catalog references before removing the legacy students.program column. It preserves existing labels, including case and trailing spaces; MySQL/MariaDB use the verified NO PAD binary collation utf8mb4_0900_bin and SQLite preserves the same distinctions. Rollback restores labels into the legacy column. Referenced programs cannot be deleted, and orphan program references are rejected. New code reads program labels through the relationship rather than duplicating the text on each student row.

Sessions now reference users with ON DELETE SET NULL. Existing orphan references are converted to guest sessions without deleting their payloads. Account removal cannot leave new orphan user references. Core one-to-one and many-to-many relationships keep their foreign keys and unique constraints. A separate additive migration supplies leading lookup indexes when an engine has not already created them; existing MySQL FK indexes are reused rather than duplicated.

`php artisan ccs:check` validates pending migrations, required tables/columns, academic foreign keys, leading relationship indexes and unique keys. A matching set of table names alone is insufficient. Migration upgrade/rollback tests run on isolated data, and GitHub deployment tests the suite on SQLite and a disposable MySQL 8.4 service before touching Hostinger.

## Local and production synchronization

Use the same committed migration files in native MySQL, Docker SQLite and production MySQL-compatible MariaDB. Their records, application keys and credentials remain separate. Docker live development now mounts migration/seed files so new migrations are available without rebuilding the image. Apply them with `docker compose --env-file .env.docker exec --user www-data app php artisan migrate`; native development uses `php artisan migrate`.

Commit the migration and dependent application changes together, then push to `main`. GitHub Actions validates the code and takes paired private production backups before running `migrate --force --isolated` and `ccs:check`. Local migrate/fresh/rollback commands must not silently target production. Already-applied migration files are not edited to update a deployed schema; add another migration instead. Local application records are not copied to production by a push.

For the owner-authorized demo (ADR 046), the three staff identities/passwords documented in README were explicitly aligned in native/Docker development and production. Existing student/academic data and staff identities were preserved; account alignment is not performed on every deploy. Exactly one account retains the CMS-admin role.

## Semester fine history (ADR 056)

The additive 2026_10_30_000005 migration creates fine_resets (unique request key and academic-year/normalized-semester pair, admin foreign key, policy, reason, counts, decimal totals and close timestamp). The nullable fines.fine_reset_id foreign key groups archived charges without deleting/recreating records. Null denotes the current ledger. Indexed current-status/date and student/period/date lookups support staff and student history. Database readiness checks the new table, fields, foreign keys, lookup indexes and unique keys. Records remain relational and independent of Statamic content.
