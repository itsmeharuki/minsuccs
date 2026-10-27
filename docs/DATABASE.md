# Database

Runtime target: MySQL 8+; verified local MySQL version is recorded in VERIFICATION.md. Use application-specific database credentials in `.env`; never commit credentials. All tables use migrations.

- users: unique email, password hash, active flag, role enum student/admin/super_admin, first/last/middle names, email verification and approval/reviewer metadata. Public registrations are inactive/pending after OTP verification. Existing trusted accounts retain approved status.
- students: unique user and student number; program/year metadata and section. Self-reported registration details require administrator review.
- academic_terms → subject_offerings ← subjects; enrollments uniquely join students/offerings.
- grades: unique enrollment, opaque configurable representation, draft/published state, release timestamp, version and actor. No default scale, GPA or grade authoring endpoint yet.
- grade_revisions: schema reserved for later audited correction workflow; not yet used by writes.
- student_registrations: UUID challenge bound to session, encrypted draft payload, hashed OTP, expiry, attempt count and optional verified user reference. Draft/code cleared on verification; unverified drafts older than 24 hours are prunable.
- editorial_records (legacy migration/rollback source only): UUID, kind, unique kind/slug, escaped plain-text title/summary/body, status/audience, publication/expiry and optional event dates/venue. Contains no academic records.
- audit_logs: actor, action, subject identity, non-sensitive metadata, timestamp. Read-only console.
- Laravel infrastructure tables: sessions, password reset tokens, jobs, cache.

No sample users or grades are seeded into the application database. Run `php artisan ccs:create-account` for approved account provisioning. No destructive database reset is part of setup.
