# Module test report — 2026-10-26

## Latest verification — CMS-authored website and images, 2026-10-29

The public website now reads identity, homepage, dean, statistics, contact, navigation and footer values from Website settings. Pages own information/listing introductions; collection entries own faculty portraits/positions, covers, gallery photos and event dates. Disabled dean/statistics content is omitted from public props. Functional UI controls remain application labels.

| Check | Result |
| --- | --- |
| Full backend suite, native PHP 8.4.23, isolated SQLite | 96 passed, 1,758 assertions |
| Full backend suite, Docker PHP 8.4.27, safe in-memory wrapper | 96 passed, 1,758 assertions |
| Final image/settings regression, native and Docker | 5 passed, 212 assertions in each environment |
| Browser verification at 1440px, 390px and 320px | 74 scenarios verified across full and targeted runs; 1 expected desktop navigation skip |
| TypeScript/Vite, Pint and changed TypeScript formatting | Passed |

New backend coverage verifies actual raster uploads/metadata, entry-specific alt text, faculty positions, covers, ordered gallery references, event end times, draft privacy, disabled global data, safe links, CMS-backed search description/browser icon, upload size/dimension/type validation, media-container restrictions, role denial, audit events and initialization that preserves owner edits/drafts. Browser fixtures use separate database, content, globals and public media directories. Real accounts, passwords and content were not reset.

The full browser run passed 66 cases with one expected skip. Eight cases were resolved through corrected native upload response matching, the mobile tab overflow menu and serial navigation checks with realistic waits for the single-process PHP development server. The final navigation/gallery rerun passed nine cases; the final faculty/dean/settings rerun passed all three screen sizes, including restoration of isolated settings after each test. Browser tests now default to one worker.

The Docker image was rebuilt and its running public page checked for loaded identity/campus images and JavaScript errors. Dean placeholder copy is removed; the section remains disabled until an approved message is supplied. Existing institutional copy/assets were moved into CMS ownership without creating sample student, fine, faculty, news or event records.

Evidence: native backend `storage/framework/testing/website-full-backend.txt`, browser `website-full-browser.txt`, `website-browser-rerun.txt`, `website-browser-final.txt` and `website-browser-settings-final.txt` in the same directory; Docker full-suite log `/tmp/minsuccs-website-content-tests.log` in Kali WSL. See [CMS/public content mapping and operations](WEBSITE_CONTENT.md). Live hosting and institutional content approval remain separate acceptance steps.

## Previous verification — CMS action repair, 2026-10-29

| Check | Final result |
| --- | --- |
| Full backend suite, native PHP 8.4.23, isolated SQLite | 91 passed, 1,548 assertions |
| Full backend suite, Docker PHP 8.4.27, safe in-memory test wrapper | 91 passed, 1,548 assertions |
| Browser coverage at 1440px, 390px and 320px | 68 scenarios verified; one expected desktop-only navigation skip |
| Docker image build, TypeScript/Vite, Pint, Prettier, diff checks | Passed |

The full browser run passed 62 cases. Six affected cases were corrected and rerun successfully: native saves return to their collection list, populated collections use a button rather than the empty-screen link, title-to-slug generation is asynchronous, retired utility GETs redirect to Overview, and browser API writes require a valid CSRF token. The final targeted run passed all six. Browser logs are under `storage/framework/testing/cms-features-browser*.txt`; the native backend log is `storage/framework/testing/cms-features-backend.txt`. Docker test output is `/tmp/minsuccs-cms-actions-tests.log` in Kali WSL.

The repair hides blocked configuration/scaffolding/collection actions on native collection screens and blueprint editing on entry forms. Entry creation and editing remain native Statamic operations. Tests cover empty and populated collection responses for both full-page and Inertia navigation, actual Create Entry clicks, draft saves/reopening across all seven collections, and news editing/publication. A read-only audit on the running Docker application opened all seven editors without errors or Overview redirects.

Full-suite coverage includes admin, super_admin, fines, students and guests; Core CMS identity/quota and role boundaries; registration/OTP/approval; fine creation/status/audits and student visibility; own released-grade privacy; profiles/passwords; editorial validation, scheduling, audiences, publication, archive/restore and deletion; public pages/search; responsive navigation and fines modals. These checks use isolated databases/content and a test mailbox. They do not establish live SMTP delivery or test unimplemented grade authoring/import, gallery album uploads or password recovery. Existing installation accounts/content were preserved, and routine screenshot changes from tests were restored.

## Earlier baseline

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

## Laravel super administration and Statamic Core (ADR 021, 2026-10-28)

- SQLite: **71 tests / 1,152 assertions passed**.
- Isolated MySQL: **71 tests / 1,152 assertions passed**; the random test database was removed by its guarded runner. The single-admin generated unique column also migrated successfully in the local application database, without creating or deleting accounts.
- Browser: the complete run recorded 52 passes, one expected desktop navigation skip, and one desktop fine test that exceeded the previous five-second CMS-login expectation while navigation was still loading. The harness now allows 20 seconds for that transition. A follow-up of all six role-separation/fine cases passed at 1440, 390 and 320px with one worker; combined coverage is 53 distinct passing cases and one expected skip. Native CMS/editorial CRUD and OTP/approval passed in the full run. The final super-admin mobile navigation was checked in the follow-up. No auth restriction was relaxed to resolve the test timing.
- Pro is explicitly disabled in PHP/browser verification. The previous Pro trial-dialog handler is removed; tests exercise Core directly. Statamic's original licensing/count middleware remains intact.
- Build/type check, Pint, Prettier and whitespace checks passed. Server config/route/view cache compilation is checked using isolated temporary paths, which are cleared afterward.

New regression coverage verifies separate login destinations, CMS count/find/query/current-user isolation, super-admin denial from CP reads/writes, CMS admin denial from Laravel staff tools, blocked native account creation, one-CMS-admin enforcement in service and database, audited Laravel provisioning, and idempotent/no-default staff seeds. Existing student grade/fine ownership and publication/approval regressions remain passing.

The task does not seed real application accounts because no staff identities/passwords were supplied. Browser accounts are synthetic and isolated. Real SMTP delivery, institutional approval and production hosting acceptance remain outstanding. Current operations are documented in ADMINISTRATION.md; older two-level CMS references in this report are historical.

## Local module schema repair (ADR 022, 2026-10-28)

The reported super-admin dashboard 500 was reproduced from the missing local `minsuccs.fines` table. The application database still had the avatar and fines migrations pending even though fresh isolated test schemas were complete. Normal `migrate` applied both pending migrations; no refresh/fresh/reset or account/password change was performed. Every application migration is now recorded as applied. The avatar migration safely skipped its already-existing column.

Added `ccs:check` for read-only detection of pending migrations, missing module tables and essential columns. Staff seeding, trusted CLI account creation and staff provisioning fail before account writes when setup is incomplete. Added regressions for missing fines, pending migration records, CLI/seeder protection and preservation of an existing password. Lifecycle coverage also found and fixed the registration migration's SQLite rollback index ordering; no application rollback was run.

Final evidence:

- **76 tests / 1,169 assertions passed on SQLite**.
- **76 tests / 1,169 assertions passed on isolated MySQL**, including migration up/down lifecycle; its temporary database was removed.
- **53 browser tests passed / one expected desktop mobile-menu skip**, in a complete single-worker run across 1440px, 390px and 320px. Includes CMS create/publish/unpublish, student registration OTP/approval using the private test mailbox, fine entry/student ownership, super-admin screens and role isolation.
- **59 actual HTTP checks passed on 127.0.0.1:8000 against the application MySQL database**, using the existing seeded admin and super admin through the real login form. Covered public pages, all seven super-admin screens, approval/fine filters, five CMS utilities, all seven collection lists/create forms, native CMS configuration pages and expected forbidden/guest redirects. No content, fines, student records or staff were created by these live read checks; login only created normal sessions. No browser JavaScript errors or HTTP 5xx responses were observed.
- Runtime schema preflight passes; one admin and one super_admin remain, and the fines table exists. Credentials are unchanged.
- Production TypeScript/Vite build, Pint and whitespace checks pass. Browser screenshots were restored to their pre-run state to preserve the existing review artifacts.
- The missing public storage link was created for avatar/media URLs and verified with a temporary PHP public-disk write → actual HTTP read → cleanup check. Only storage/app/public is linked; private storage remains private.

The current application mail driver is `log`, so real OTP email delivery still requires approved SMTP settings. That fail-closed behavior is intentional; testing mailbox delivery is not inbox acceptance. Grade entry/import, roster editing and other previously deferred features are not claimed as implemented. Deployment/institutional acceptance remains separate.

## Dedicated fines staff (ADR 023, 2026-10-28)

The source audit found existing fines records and administration tools, but no dedicated fines role. Added a Laravel-only `fines` role and `/fines` workspace using the same services and database records as the CMS admin and Laravel super admin. Staff can record student fines, update amounts and reasons, and mark records unpaid, paid or waived. Students see only their own records; staff notes remain private. Changes retain actor audit entries. Fines staff cannot enter the CMS, super-admin tools, student grades, approvals or account provisioning.

- **85 tests / 1,290 assertions passed on SQLite and isolated MySQL** after the final validation change. Coverage includes role boundaries, shared-record visibility, student ownership, payment transitions, audit entries, password changes, provisioning, idempotent seeding, and malformed/HTML-only input rejection without writes.
- **Nine targeted browser cases passed** across 1440px, 390px and 320px: six existing role/fines cases passed in the initial run; all three new fines-staff cases passed after correcting the test's status-combobox locator. The initial three failures were locator failures. These checks exercise fine creation, paid status, shared visibility, restricted navigation and account settings. New `fines-staff-*.png` screenshots document the responsive workspace; existing screenshots were restored from their pre-run copies.
- Production TypeScript/Vite build, Pint, Prettier and whitespace checks passed.
- The additive role migration was applied to local application MySQL, and `ccs:check` passes. A local fines account was created through the configured staff seeder without changing existing admin/super-admin credentials. Passwords are not stored in repository documentation.
- Real application login redirects fines staff to `/fines`. HTTP checks returned 200 for fines/account settings and 403 for CMS, super-admin dashboard, approvals and student grades. The native CMS user count remains one. These live checks created no student debt records; browser/backend writes used isolated fixtures.

The earlier full browser suite remains the latest broad editorial/OTP run; this follow-up covers the changed fines and role paths. Actual SMTP delivery and production hosting remain outside this local verification.

## Docker SQLite portability (ADR 024, 2026-10-28)

- Actual image build and Compose startup passed using the existing Docker Engine inside Kali WSL 2. The image runs PHP 8.4.27/Apache, installs Composer-locked Laravel/Statamic packages, publishes native CP assets, and builds the frontend with Node 22 and `npm ci`. Composer platform requirements pass.
- All ten existing migrations applied to a fresh Docker SQLite volume. `ccs:check`, the HTTP health check and `docker/verify.php` pass: exactly three initial staff accounts, one CMS identity, no student/fine/grade/registration samples, SQLite foreign keys and WAL enabled.
- **85 backend tests / 1,290 assertions pass inside Docker** using `docker/test.sh`, which explicitly selects in-memory SQLite, test infrastructure drivers, reduced test hashing cost and empty bootstrap credentials. The initial Linux run exposed Inertia's default `js/Pages` casing; configuration now points its testing resolver at the actual `js/pages` directory. The first run also exposed inherited staff seed variables; the wrapper removes them. No application tables were refreshed by these tests.
- **31 actual HTTP/browser checks pass** against Docker port 8080: public pages, all three staff logins, CMS/Laravel screens, forbidden role crossings, private-file denial and no browser runtime errors. These checks create normal sessions but no content or academic records.
- Stopped-volume export/restore passed into a separately named temporary Docker project. SHA-256 comparisons matched the SQLite file, application key and bootstrap credential file before startup. The restored app became healthy and passed fresh-account verification. Only that temporary project's volumes were removed afterward.
- Recreating the original app retained the original Docker accounts/passwords/key/database and passed the same fresh-schema verification. The existing native MySQL installation was not copied, migrated or reset. CMS content remains in the checkout's reviewed bind mounts; uploads and private state remain in named volumes.
- A targeted missing-key check mounted the existing SQLite volume read-only with empty temporary storage. Startup refused to generate a replacement key and stopped before database access, preserving the requirement to restore matching state together.
- PHP formatting, Compose configuration and whitespace checks pass. Windows Desktop and native Kali installation instructions are source-checked documentation; no Docker Desktop installation or separate physical Kali machine acceptance is claimed. Native Engine in WSL requires an open Linux session while developing.

Docker is the local collaboration environment. Production shared-hosting/MySQL acceptance, live SMTP and institutional acceptance remain separate.

## Fines staff UI follow-up (2026-10-28)

The fines-only Laravel presenter now has a CCS yellow/orange banner, summary cards, records/form columns on desktop, mobile record cards, labelled status badges, search/reset controls, record pagination and compact entry/edit fields. The existing shared fine form now supplies explicit labels, field-level errors and retained input to all three staff presenters. Small role-specific JavaScript confirms student names, reveals settlement fields for paid/waived records, focuses the entry field/error field and disables the submit button while submitting. Forms retain server validation and work without enhancement. Academic services, records, authorization and one-CMS-admin behavior are unchanged.

- **23 backend tests / 334 assertions passed** covering FinesRoleTest, FinesTest and AdministrationSeparationTest, including shared visibility, student ownership, validation, settlement transitions, audit entries and role isolation.
- **12 distinct targeted browser cases passed across 1440px, 390px and 320px**, including the staff fine lifecycle/search/status filters, field state/student confirmation, invalid-ID field errors and retained values, JavaScript-disabled form rendering, CMS fine entry, student visibility and super-admin/CMS separation. The initial desktop entry-link focus check found the browser's default fragment focus overriding the input focus; the handler now explicitly scrolls/focuses the form. Eleven initial cases passed; the final three-viewport fines lifecycle rerun passed after the fix.
- Updated `fines-staff-desktop.png`, `fines-staff-mobile.png` and `fines-staff-small-mobile.png` screenshots were visually reviewed. Other screenshot artifacts were restored from their pre-run copies.
- JavaScript syntax, Prettier and whitespace checks passed. Docker rebuilt successfully, including its normal TypeScript/Vite production build and Composer platform checks, and the updated app became healthy on port 8080.
- **31 actual Docker HTTP/browser smoke checks passed** after rebuild: public pages, all three real seeded staff logins, allowed/forbidden role routes and private-file denial, with no browser runtime errors. These checks created normal sessions and no student/fine records.

No real student/fine records were created by the isolated backend/browser fixtures. This is a presentation/form-interaction change; Statamic's editorial ownership and academic privacy remain unchanged.

## Fines modal forms (2026-10-28)

Fines staff now see records/totals on the main page. Create/edit and account-password forms open in native dialogs with a dark CCS-green backdrop, white surface and yellow accent. Dialogs support explicit Tab/Shift+Tab wrapping, Escape, Cancel, Close, backdrop dismissal, restored opener focus, page scroll locking and preserved filter/search/page context. Fine/password errors reopen the appropriate dialog; entered fine data is retained. JavaScript-disabled links use server-rendered open dialogs and navigation-based dismissal. Admin/super-admin presenters retain their existing forms through shared fine/password partials; authorization and data ownership are unchanged.

- **23 backend tests / 334 assertions passed** for fines, staff role separation and shared administration.
- **12 distinct targeted browser cases passed** across desktop 1440px, mobile 390px and small mobile 320px: fine creation/edit/payment, CMS/student shared visibility, invalid fine fields, no-JavaScript form fallback, modal focus/dismissal/filter preservation and failed-password modal reopening. Nine cases passed initially; the final three modal-interaction cases passed after explicit focus wrapping and a close-event-aware URL expectation were added.
- Updated the three main fines-workspace screenshots and added `fines-modal-{desktop,mobile,small-mobile}.png`; desktop and mobile modal presentation was visually reviewed. Other screenshot artifacts were restored from pre-run copies.
- JavaScript syntax, Prettier and whitespace checks passed. Docker rebuilt and became healthy, including its normal Composer platform and TypeScript/Vite build checks.
- Actual Docker browser checks at 1440px, 390px and 320px confirmed initially hidden fine/password forms, both modal open/close flows, the dark green backdrop, no page overflow and no runtime errors. These read checks changed no student records or passwords.

The changes add no role, CMS identity, migration, package or financial data source. Student privacy and native Statamic ownership remain unchanged.

## Focused CMS workspace and navigation (ADR 025, 2026-10-28)

The overview's Announcements/Events links pointed at `collections.entries.index`, a JSON listing API. They now use native `collections.show` pages, together with all seven collection shortcuts in the curated sidebar. The overview shows three relevant counts and direct content/student actions; fine totals and development notes were removed. Unused developer/structural sections are outside the normal workspace, and old links return to Overview with an explanation. Matching mutations are denied. Native entry CRUD, metadata, personal preferences and licensing remain available; no Statamic vendor or license-count code was patched.

- **88 backend tests / 1,396 assertions passed on SQLite**, including three new navigation/feature-boundary regressions. Tests verify all twelve sidebar destinations, native collection page responses, unused GET/Inertia redirects, denied configuration writes, preserved licensing, draft/recent-entry visibility and existing role/grade/fine ownership.
- **Six CMS browser tests passed** at 1440px, 390px and 320px in one run. Each viewport covers all seven native entry editors, draft/save/publish/unpublish/public visibility/logout, actual overview-link clicks, supported student tools, unused configuration recovery and return to the public React website. No browser runtime or HTTP 5xx errors occurred in those flows.
- An initial actual Docker audit clicked 32 existing links. Standard pages rendered, but the overview collection shortcuts returned raw entry JSON rather than page headings. A separate developer blueprint route referenced a missing `show` method in the installed CMS; it is now routed outside the supported workspace without altering vendor code.
- **26 actual Docker navigation clicks passed after rebuilding**, including sidebar and overview collection shortcuts, student tools and account settings. All seven collection destinations rendered their proper page headings; no runtime/5xx errors were recorded. These read checks created no content, students or fines.
- Docker became healthy after its normal Composer platform and TypeScript/Vite production build checks. Pint, Prettier and whitespace checks passed. CMS screenshots were updated; unrelated screenshots were restored from their pre-run copies.

README, registration/administration operations and architecture decisions now match the simplified navigation. Existing native MySQL data, three staff roles, the single CMS identity, content ownership and institution/provider acceptance boundaries are unchanged.


## Docker seed credential follow-up — 2026-10-29

- Updated Docker environment example and README to use matching local development seed credentials; blank/custom passwords remain supported and native MySQL defaults remain unchanged.
- Rebuilt the Docker image and verified all three documented accounts through browser sign-in on both the existing port 8080 installation and a separate fresh SQLite installation on port 8091 (six successful logins with correct role destinations).
- Fresh-install schema verification passed: three staff accounts, exactly one CMS identity, no sample student/grade/fine records, WAL and foreign keys enabled.
- In the disposable installation only, changed the fines password and verified the credentials helper suppresses the stale password and exits 1. Existing installation schema/seed verification still passed afterward. Removed only the disposable test project and its volumes.
- AdministrationSeparationTest: 9 passed, 120 assertions. Pint and git diff checks passed. Existing accounts, data and passwords were preserved.

## Concurrent native/Docker login investigation — 2026-10-29

- Reproduced a session collision in a single browser context: native and Docker emitted `minsu-ccs-session` on 127.0.0.1; after signing in on Docker, native `/cp` returned to `/login`.
- Compose now sets `SESSION_COOKIE=minsuccs-docker-session`; the running Docker container was recreated and is healthy. No password, database, application key or role was changed.
- Real browser verification passed with both CMS sessions in two tabs and two rounds of revisiting each dashboard. Wrong Docker password on native reproduced the reported invalid-credentials message; the correct native password signed in immediately afterward. Both documented admin passwords worked on their corresponding servers.
- Docker schema/seed verification and git diff checks passed. The reported rejection of the matching password on both ports remains unconfirmed in the user's browser; session collision is a separately reproduced and fixed defect.


### Continued sign-in diagnosis

- Added a local-only Docker/Native label on the login page and a local-only rejected-login warning recording only server, database driver and rejection reason. Existing generic public errors, rate limits and eligibility enforcement remain intact. No credentials or account identifiers enter this log.
- AdministrationSeparationTest: 11 passed, 153 assertions, including all three diagnostic reasons and production exclusion. Production frontend build (TypeScript and Vite) and Docker image build passed.
- Browser checks verified the new setup labels, both real CMS sign-ins, simultaneous native/Docker session retention, and a successful native retry after intentionally submitting its wrong Docker password. The native log recorded password_mismatch for that controlled failure.
- Interactive browser launch was blocked by automatic approval review; browser checks ran headlessly. No user browser settings or account passwords were changed. User-browser acceptance is still required for the reported rejection of the correct password.
