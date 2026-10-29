# Database

Runtime target: MySQL 8+; verified local MySQL version is recorded in VERIFICATION.md. Use application-specific database credentials in `.env`; never commit credentials. All tables use migrations.

ADR 024 adds Docker development with a separate SQLite database in a Linux named volume. All migrations run unchanged; WAL, foreign keys and a five-second busy timeout are enabled. Fresh Docker bootstrap generates only the three staff identities and keeps its key/credentials in private persistent storage. No host SQLite file or MySQL dump is copied into the image. See [Docker setup](DOCKER.md).

- users: unique email, password hash, active flag, role enum student/admin/super_admin/fines, first/last/middle names, email verification and approval/reviewer metadata. Public registrations are inactive/pending after OTP verification. Fines staff are Laravel-only accounts and do not occupy the unique CMS-admin slot.
- students: unique user and student number; program/year metadata and section. Self-reported registration details require administrator review.
- academic_terms → subject_offerings ← subjects; enrollments uniquely join students/offerings.
- grades: unique enrollment, opaque configurable representation, draft/published state, release timestamp, version and actor. No default scale, GPA or grade authoring endpoint yet.
- grade_revisions: schema reserved for later audited correction workflow; not yet used by writes.
- student_registrations: UUID challenge bound to session, encrypted draft payload, hashed OTP, expiry, attempt count and optional verified user reference. Draft/code cleared on verification; unverified drafts older than 24 hours are prunable.
- editorial_records (legacy migration/rollback source only): UUID, kind, unique kind/slug, escaped plain-text title/summary/body, status/audience, publication/expiry and optional event dates/venue. Contains no academic records.
- audit_logs: actor, action, subject identity, non-sensitive metadata, timestamp. Read-only console.
- Laravel infrastructure tables: sessions, password reset tokens, jobs, cache.

No sample users or grades are seeded. StaffAccountSeeder bootstraps staff only when private environment credentials are supplied; it never resets existing accounts. The generated nullable unique users.cms_admin_slot permits exactly one role=admin, including inactive accounts. Students and super_admin do not occupy the CMS slot. Existing duplicate admins block the additive migration for operator reconciliation; no users are deleted. No destructive reset is part of setup.
