# Module test report — 2026-10-26

Tested the implemented application modules and native Statamic integration locally. All final checks passed. Synthetic users/content were confined to isolated test databases and CMS folders.

| Check | Result |
| --- | --- |
| PHP suite on in-memory SQLite | 52 passed; 836 assertions |
| Same PHP suite on temporary MySQL database | 52 passed; 836 assertions; temporary database removed |
| Chromium desktop 1440px, mobile 390px, small mobile 320px | 47 passed; 1 expected skip (mobile navigation on desktop) |
| TypeScript and Vite production build | Passed |
| Composer validation, Pint, Prettier and diff checks | Passed |

## Module coverage

| Module | Verified behavior |
| --- | --- |
| Pages, programs, faculty, announcements, news, events, gallery | Native create/edit, draft, publish, archive, restore, delete, correct public DTOs, deletion audit |
| Registration / email OTP | Encrypted unverified drafts, hashed/expiring codes, resend/attempt quotas, replay and cross-session protection, failed SMTP and duplicate-ID checks |
| Student approvals and staff roles | Pending/rejected login blocking, regular-admin review, stale review rejection, super-admin-only account creation, native identity bypass rejection |
| Registration browser workflow | Form, wrong then correct OTP through isolated test mailbox, pending login rejection, separate admin approval and approved student login/profile on all three screen sizes |
| Native CMS browser workflow | All seven collection editors render; draft save, publish, public detail, unpublish, audit visibility and CMS logout work at all three sizes |
| Publication | Same-day scheduling, exact-second release/expiry boundaries, archived/draft isolation, student-only and both audiences |
| Validation | Required plain text, slug/path rejection, duplicate slugs, audience, release/expiry order, event start/end order, password strength/current password |
| Admin utilities | Overview, student directory search/pagination, newest-first audit pagination, password update, private response headers, read-only directory/audit routes |
| Other native CP surfaces | Collection index, assets, globals, navigation, taxonomies, blueprints, fieldsets, forms, users, groups, permissions, preferences and utilities render under the admin gate |
| Public site | All existing routes, supplied campus asset integrity, search, pagination, hidden content isolation, responsive navigation, loaded images and browser runtime errors |
| Student portal | Dashboard, announcements, events, profile, settings, logout, own released grades, cross-student query manipulation, no grade writes, private history and headers |
| Authentication/authorization | Shared login and role redirects, inactive accounts, throttling, password changes, admin-only CMS reads/writes, ignored stored super flag, old admin write removal, React/CP navigation boundary |
| Editorial importer | Dry run writes nothing, retry idempotency, preservation of CMS edits, source conflicts and whole-batch slug collision rejection |

## Fixes and registration extension

HTML-tag-only body/summary values passed validation and became empty after sanitization. The editorial lifecycle now strips tags and trims before validating required plain text. Regression checks verify rejection and ensure invalid content is not written.

The owner-approved registration extension adds student/admin/super_admin roles, OTP-before-review and explicit student approval (ADR 016). Registration/password changes and role authorization are covered without external inbox delivery. Native Statamic frontend auth actions are blocked so they cannot create a session outside this workflow.

The browser tests also now use the native CMS logout destination (`/login`) and the mobile Sidebar tab when editing slugs.

## Reproduce

```powershell
php vendor/phpunit/phpunit/phpunit
php tests/run-mysql.php
npx playwright test --workers=1
npm run build
php vendor/bin/pint --test
npx prettier --check tests/Browser/site.spec.ts
composer validate --no-check-publish
git diff --check
```

The MySQL runner requires local database creation privileges and uncached application configuration. It creates a random `minsuccs_testing_cms_*` database, supplies that database explicitly to PHPUnit and removes only that database afterward. It never refreshes the application database. Browser tests use the existing guarded SQLite fixture and dedicated CMS folder under `storage/framework/testing`.

## Limits

This verifies implemented behavior, not every vendor feature or a production deployment. Grade entry/import/correction, roster editing, gallery album uploads and password recovery remains unimplemented. Live OTP delivery requires provider credentials and inbox acceptance. Native assets/forms/navigation pages rendering does not establish an institutional upload/form workflow. Statamic production licensing, hosting, email delivery and institutional acceptance still require separate verification. CMS/editorial ownership and the academic privacy boundary remains unchanged; the owner-approved role expansion is documented in ADR 016.


## Registration UI and CMS introductions follow-up (ADR 017)

The updated SQLite suite passes 55 tests / 940 assertions, including CMS-controlled homepage About text, Programs/Faculty/News introductions, hidden/scheduled intro-page isolation and first-to-fourth-year validation. TypeScript/Vite build, Pint, Prettier and diff checks pass. The earlier isolated MySQL result above remains the last MySQL run.

Registration uses mixed 3/2-column rows, icons/placeholders, sign-in input height and consistent Sign up wording. All six targeted CMS/signup browser cases passed at 1440px, 390px and 320px after the final layout change; the 41 public/student browser checks passed in the broader run. Browser checks compare control heights, assert row alignment and all four year labels, and complete the OTP/admin-approval flow. The CMS browser harness handles the native local Pro trial notice when it appears between page loads; production licensing requirements are unchanged.
