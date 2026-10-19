# Database

Runtime target: MySQL 8+; verified local MySQL version is recorded in VERIFICATION.md. Use application-specific database credentials in `.env`; never commit credentials. All tables use migrations.

- users: unique email, password hash, active flag, enum admin/student. No public registration.
- students: unique user and student number; optional approved program/year metadata.
- academic_terms → subject_offerings ← subjects; enrollments uniquely join students/offerings.
- grades: unique enrollment, opaque configurable representation, draft/published state, release timestamp, version and actor. No default scale, GPA or grade authoring endpoint yet.
- grade_revisions: schema reserved for later audited correction workflow; not yet used by writes.
- editorial_records: UUID, kind, unique kind/slug, escaped plain-text title/summary/body, status/audience, publication/expiry and optional event dates/venue. Contains no academic records.
- audit_logs: actor, action, subject identity, non-sensitive metadata, timestamp. Read-only console.
- Laravel infrastructure tables: sessions, password reset tokens, jobs, cache.

No sample users or grades are seeded into the application database. Run `php artisan ccs:create-account` for approved account provisioning. No destructive database reset is part of setup.
