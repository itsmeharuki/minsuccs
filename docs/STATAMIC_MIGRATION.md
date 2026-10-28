# Statamic admin migration

Current access update (ADR 021): Statamic Core now has one role=admin CMS identity. Super admins use Laravel `/super-admin` and are denied `/cp`; students remain Laravel-only identities. Native CMS user creation is blocked. Earlier Pro/two-level CMS notes below describe migration history and are superseded by [current administration operations](ADMINISTRATION.md).

Approved 2026-10-26. Native Statamic 6.38 runs inside this repository at `/cp`. Public pages and the student portal retain their existing routes and appearance.

## Function mapping

| Previous admin function | Native CMS destination |
| --- | --- |
| Dashboard | Utilities → College overview |
| Pages, programs, faculty | Collections → matching collection |
| Announcements, news, events, gallery | Collections → matching collection |
| Student directory | Utilities → Student directory (read-only MySQL) |
| Audit log | Utilities → Audit log (read-only MySQL) |
| Password settings | Utilities → Account settings |

Save drafts in the native entry editor. Use Publish to publish, Release date/time to schedule, optional Expiry date/time, and Archived to hide an entry. Announcements support public/students/both audiences. Other collections are public-only. Publishing without a release date records the current application time. Public visibility requires published, non-archived, released, unexpired content and matching audience. Body and summary are plain text. Event start is required. About/contact/privacy/accessibility retain their page slugs.

Student records, grades, enrollments, passwords and audits remain relational. Grade entry/import, roster editing and album upload did not exist in the old console and are not introduced here. Account creation remains the approved interactive `php artisan ccs:create-account`; no default accounts or passwords are created. Student CMS access and impersonation are blocked. ADR 016 adds public registration with OTP/admin approval and separates admin from super_admin access; see [registration operations](REGISTRATION.md).

## Installation and activation

`composer install` discovers Statamic and publishes prebuilt CP assets through the post-autoload hook. Generated `public/vendor` and runtime caches are ignored. Persist and back up authored `content/collections` files; deployments must not overwrite content with an empty checkout. CP blueprint/structure changes also require persistence/versioning. Keep content and Statamic cache directories writable by the application user.

```powershell
php artisan migrate
php artisan ccs:import-statamic --dry-run
php artisan ccs:import-statamic
php artisan statamic:stache:clear
npm ci
npm run build
```

Local activation mapped zero existing editorial records because the source was empty. Import preflight rejects UUID/slug conflicts without writing. Retries skip mapped source records and preserve later CMS edits. Non-canonical legacy slugs require an approved redirect before import. Academic tables are never imported. Legacy editorial tables remain read-only after selecting `CCS_CONTENT_DRIVER=statamic`.

Local ignored `.env` enables Pro evaluation. `.env.example` defaults Pro off. Confirm the production edition/license, domain and `STATAMIC_LICENSE_KEY` before deployment. No license purchase or live deployment is included. See [official licensing](https://statamic.dev/getting-started/licensing).

## Backup and rollback

A validated encrypted pre-change database/source backup is retained in ignored private storage at `storage/app/private/statamic-backup-20261026-153240`. Its separate local key is restricted to the current Windows account. Keep the key secure; never publish backup contents.

Before rollback, enter maintenance mode and back up current MySQL and CMS files. Setting `CCS_CONTENT_DRIVER=database` and clearing configuration cache restores legacy snapshot reads only. Later CMS edits are not automatically copied back. Restore the old admin console only by restoring the matching pre-change source, dependency lock and database from the secured backup in a maintenance window. Reconcile subsequent accounts, edits and audits first. Verify public routes, login, roles and own-grade privacy before ending maintenance. Do not delete current content or roll back live user migrations as a shortcut.

Filesystem saves and database audits are not one transaction. A database audit intent is written before saving and completion afterward. A failed intent blocks the write. An intent without completion requires checking the entry UUID/file state before retrying. Audit metadata includes identity/state, never entry bodies or private academic data.

## Local verification (2026-10-26)

The expanded [module test report](MODULE_TEST_REPORT.md) records 52 passing PHP tests / 836 assertions on both SQLite and isolated MySQL, plus 47 passing browser checks and one expected desktop skip. Native collection create/edit/publish/archive/restore/delete, exact release/expiry boundaries, admin tools and student grade privacy are covered. Production build and formatting/dependency checks passed.

A validation fix now sanitizes plain-text body/summary before checking required fields, preventing HTML-only values from becoming empty saved content. Browser accounts/content remain confined to ignored test storage.

These checks do not constitute production deployment, a purchased license or institutional acceptance.
