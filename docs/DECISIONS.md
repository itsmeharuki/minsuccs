# Architecture decisions

## ADR 001 — Local Laravel application in the repository root (2026-10-19)

Owner requested all project files directly in `C:\Users\escar\Music\minsuccs`. No application wrapper directory and no hosted Sites deployment. Retain supplied docs and original `background.jpg`. Public copy is `public/assets/images/campus-background.jpg`; both supplied image references point to the same source file. Text-only CCS wordmark is a department label, not an official seal. Official identity assets await authorization.

## ADR 002 — Foundation and public/editorial milestone

Follow the master spec's phased implementation. Implement Laravel 13, Inertia **2.x**, React/TypeScript, Vite, Tailwind 4; only admin/student roles. This build includes public routes, session login/logout, password change, student dashboard/profile/released-grade reader, editorial create/edit/archive/publication/scheduling, student directory reader, and read-only audit log. No public registration or default account. Provision approved accounts with `php artisan ccs:create-account`.

Grade writes/imports/publication/correction, roster CRUD/import, full media library, and password recovery are remaining milestones, not represented as completed. No real academic data is loaded. Grading scale and institutional authority remain unconfirmed; no numeric scale or GPA assumptions. No fake working controls for deferred features.

## ADR 003 — CMS ownership

Editorial persistence is a focused `editorial_records` table with stable UUIDs, per-kind unique slugs, publication dates, expiry, and audience. Immutable ContentData DTOs reach React through application-owned readers. PageReader, AnnouncementReader, EventReader, NewsReader and MediaUrlResolver bind in ContentServiceProvider. Plain text is stripped of tags when saved and escaped by React. No rich HTML, arbitrary code, generic page builder, private media uploads, or CMS dependency. /cp remains reserved; no catch-all routes. A later Statamic adapter replaces bindings without moving academics or identities. PageData, AnnouncementData, EventData, and NewsData are immutable specialized DTOs sharing the stable ContentData presentation shape.

## ADR 004 — Database and deployment

Runtime uses MySQL with migration-based schema. Local machine offers MySQL 9.7 (satisfies the 8+ floor); target hosting/version/credentials remain unconfirmed. PHPUnit uses isolated in-memory SQLite by default; MySQL regression checks use a separate `minsuccs_testing` database only. Browser tests use an isolated ignored SQLite file and random synthetic test passwords. Never run refresh/fresh against the application database. No required Redis or persistent queue worker. Sessions encrypted, cache file-based, Asia/Manila application timezone. Production needs HTTPS, secure cookie configuration, approved mail/identity recovery, backups, restore tests and institutional UAT.

## ADR 005 — Publication and grade visibility

Published editorial content is visible only after its non-null release date and before optional expiry. Student-only announcements never reach anonymous public controllers. Student readers include public/both/student announcements. Non-announcement collections are public-only. Scheduled release is query-based and does not depend on cron. Academics remain in separate relational tables and the own-grade query derives identity exclusively from the authenticated user, with released status/date enforced. Private portal responses use no-store/noindex. Admins do not impersonate students.

## ADR 006 — Supplied identity assets and green campus treatment (2026-10-19)

Owner supplied `public/assets/images/school logo.webp` and `public/assets/images/ccslogo.png` and explicitly requested their use. This supersedes ADR 001's temporary text-only branding/awaiting-logo state. Display both original transparent assets without recoloring, redrawing, stretching, or trimming. The second supplied asset reads Information Technology; its image description reflects that identity while the application's college name remains aligned with the master spec. The school seal also becomes the favicon.

Use the owner-requested https://mbc.enrollment.minsu.edu.ph/ as visual inspiration for a green-tinted campus backdrop and light translucent sign-in panel. Retain this project's own campus photograph, content, navigation and authentication. Apply the tint to the homepage hero and full login backdrop; keep mobile login branded and readable. No reference-site imagery, code, institutional policies, enrollment features or campus-specific claims are imported. No decorative animation is added. Content adapters, DTOs, academics, permissions, and future Statamic adoption are unaffected.

## ADR 007 — Continuous campus background; orange/yellow emphasis (2026-10-19)

Owner explicitly requested the full campus background across all sections, with orange dominant and yellow supporting the CCS identity. This supersedes ADR 006's green background treatment and the provisional master-spec color emphasis. Original supplied logos remain unchanged.

Render one fixed campus-photo layer behind the entire application, using an orange-to-yellow tint. All public sections, footer, informational pages, sign-in, and portal share that background. Section washes and light warm panels let the photo continue behind content while keeping text/forms/tables readable. The hero adds a brown contrast wash without introducing another photo. Orange actions and warm navigation states are primary; green remains in the original identity assets and publication/success states. No animation, database, role, grade, content DTO or CMS ownership changes. Theme implementation is isolated in resources/css/department-theme.css, loaded after the base component styles. Statamic readiness is unchanged.

## ADR 008 — Plain interface copy (2026-10-19)

Owner requested direct wording without generic AI-style slogans or unnecessary text. Replace default marketing copy with the college name, clear section titles, action labels and short instructions. Examples: College of Computer Studies, Programs, Announcements & events, Sign in, Create content. Retain useful validation, publication, grade-privacy and account-help instructions. This changes hardcoded interface text only; authored editorial records are untouched. Apply this wording preference to future UI work in this project.

## ADR 009 — Light three-color design, plain About, fewer icons (2026-10-19)

Latest owner direction supersedes ADR 007's dark orange treatment: use orange, yellow and green with light photo washes, never a dark photo overlay. Green is used for headings/navigation, orange for primary actions, and yellow for accents. Footer, hero and login now use light surfaces and dark readable text.

The homepage About section has a solid white background and no campus photo. The entire /about page uses a solid white wrapper. Keep these exceptions when extending the shared campus backdrop. Public sections use typography and spacing rather than icon cards or repeated decorative arrows. Remove decorative homepage/empty-state/program/login/dashboard artwork; retain functional navigation, menu, password visibility, search, paging and editing controls. Original logos remain unchanged. No auth, academic record, database, content DTO or CMS ownership changes; Statamic readiness is preserved.

## ADR 010 — CCS-first branding and unified sign-in panel (2026-10-19)

Owner requested visible semi-transparent orange/yellow/green identity colors on banners, including About, and stronger department-logo/college-name emphasis. About keeps its white base and no campus photo; its banner uses translucent color bands over white. Page, program, student portal and grade-summary banners share that light three-color treatment. No dark photo wash is reintroduced.

Shared branding prioritizes the larger supplied department logo and College of Computer Studies name; the university seal/name are secondary. The department logo is also used on the desktop homepage hero and as favicon. Login is one unified two-column panel inspired by the referenced MinSU enrollment site: large department logo and college name on the identity side, sign-in form on the other. Mobile stacks a compact department identity header above the form. No reference-site code or assets are copied. Functional controls and existing role/privacy behavior are unchanged. Statamic readiness is preserved.


## ADR 011 — Minimal shadcn/ui redesign (2026-10-19)

Owner requested a minimalistic, more modern, responsive and smoother design using shadcn/ui. This supersedes ADR 007's fixed campus photo behind every section: the photo now appears only in the homepage hero and the desktop sign-in panel, always under a light wash (ADR 009 still applies: no dark overlays). Other surfaces are white or the spec's soft `#F8FAF7`.

- UI primitives are shadcn/ui (new-york style, Radix) in `resources/js/components/ui`, configured by `components.json` with the `@/` alias for `resources/js`. Forms keep native `<select>` (shadcn NativeSelect) so status/audience remain real comboboxes. Publication confirmation is an AlertDialog; mobile public and portal navigation are Sheets.
- Tokens live in `resources/css/app.css` (`department-theme.css` removed). Spec green `#176B46` drives navigation, headings and focus; primary buttons use orange `#B4510B` (5.1:1 with white, WCAG AA) because spec orange `#E88B24` is 2.6:1; yellow is the accent. A flat green/yellow/orange band is the single signature element (header top, hero base, footer, sign-in, portal sidebar).
- Type: self-hosted Bricolage Grotesque (headings) and Public Sans (body) via Fontsource; no external font requests.
- Performance: `npm run images` writes resized WebP/AVIF derivatives to `public/assets/images/optimized` (hero 25–160 KB instead of the 2.9 MB JPEG; logos 8–22 KB instead of 403 KB). Supplied originals are untouched and the JPEG remains the `<img>` fallback. Inertia links prefetch on hover; vendor code splits into inertia/radix chunks.
- Motion: one hero entrance plus user-triggered sheet/dialog transitions; all disabled under `prefers-reduced-motion`.

Presentation only: no route, controller, auth, role, grade, database, content DTO or CMS changes. Statamic readiness is unchanged.

## ADR 012 — Yellow-led theme (2026-10-19)

Owner clarified that the college theme is yellowish. This supersedes ADR 009/011's orange primary actions: yellow `#F4C542` is now the primary color (main buttons, avatars, portal call-to-action, selected sidebar tint) with dark ink text (10:1 contrast); pale yellow `#FFFBEB` replaces `#F8FAF7` as the soft surface (listing headers, updates band, footer, portal background); the hero and sign-in photo washes are warm yellow instead of white. Green stays for headings, navigation text, focus rings, success and published states, and for buttons placed on yellow surfaces. Orange remains in the three-color band and accents. White text is never placed on yellow. Presentation only; Statamic readiness unchanged.

## ADR 013 — Inter typeface (2026-10-19)

Owner requested a professional sans-serif font. Inter (self-hosted via `@fontsource-variable/inter`) replaces ADR 011's Bricolage Grotesque headings and Public Sans body; one family is used for all text, with weight and size carrying hierarchy. `--font-display` aliases `--font-sans`. Presentation only.

## ADR 014 — Campus stats banner and dean's message (2026-10-19)

Owner supplied a reference for a campus-photo stats banner and a leader-message section. Homepage order is now: … About → dean's message → announcements & events → programs → News → stats banner → student portal banner → footer (dean moved after About at owner request).

- Stats banner (`components/home/CampusStats.tsx`): campus photo under a deep-green overlay, with yellow figures and white labels. This is an owner-requested exception to ADR 009's light-wash rule, scoped to this banner. The figures are those supplied by the owner (Staff 302, Students 10,531, Years 3); "Colleges" was removed at the owner's request. They live in one constant and need verification before launch. Numbers count up once when the banner scrolls into view. Under reduced motion they appear immediately, and screen readers get the final value.
- Dean's message (`components/home/DeanMessage.tsx`): portrait with a yellow nameplate, an opening quote mark and message paragraphs. The dean's name, photo and message are awaiting the owner, so a clearly labeled placeholder renders until the `dean` constant is filled. No name or message was invented.

Presentation only; Statamic readiness unchanged.

Update (2026-10-19): the owner supplied the dean's portrait and name, John Edgar S. Anthony. The photo's background was removed locally with an on-device model and no frame is drawn; the cutout sits directly on the page above the yellow nameplate. The original and the cutout are kept in `resources/images/` (not publicly served); `npm run images` writes `optimized/dean-{480,800}.webp` with transparency. The message is temporary lorem ipsum at the owner's request and must be replaced before launch.

## ADR 015 - Admin migration to Statamic 6 (2026-10-26)

Owner explicitly approved Statamic installation and migration of existing admin functionality. This supersedes the deferred-install restriction. Native Statamic 6.38 owns `/cp`; `/admin/*` GET links redirect there. Old React admin screens/write endpoints are removed. Public/student Laravel/Inertia 2 routes, frontend props, branding and supplied assets remain unchanged. Statamic frontend catch-all routing is disabled.

Editorial collections own pages, programs, faculty, announcements, news, events and gallery. Native blueprints preserve plain text, release/expiry, audience and archive rules. Public controllers retain application interfaces/DTOs via StatamicContentReader. Date filters compare Carbon instants, including same-day schedule boundaries. MySQL remains authoritative for users and all academic/audit records. Existing overview, read-only student directory, audits and password settings are CP utilities. Grade entry/import and roster editing are not added.

Existing login sends active admins to `/cp`; students retain their dashboard. Eloquent CMS wrappers derive super access only from active admin role, ignoring stored super flags or supplementary CMS roles. Impersonation is disabled. Exactly admin/student roles remain; no accounts or passwords are seeded. Shared password rules remain enforced.

The importer preflights conflicts, preserves canonical UUID/slugs and visibility metadata, and uses source checksums for safe retries that retain later CMS edits. Non-canonical legacy slugs require an approved redirect before import. Legacy tables remain read-only migration/rollback input, never a second publishing source. Local source had zero editorial records at activation. Academic rows are never imported.

Filesystem content writes record a database intent before saving and completion afterward. They are not a single cross-storage transaction; an unmatched intent requires reconciliation. Metadata excludes entry body/private academic data. A validated encrypted pre-change database/source backup is retained privately.

Local Pro evaluation is enabled in ignored .env. No license purchase or deployment is included; production license/domain/hosting and institutional UAT remain outstanding. See STATAMIC_MIGRATION.md for operations and rollback.


## ADR 016 - Student registration, email OTP and administrator levels (2026-10-26)

Owner explicitly approved public student registration and the new super-admin level. This supersedes the previous exactly-two-role/no-public-registration requirements. Application roles are student, admin and super_admin. Existing full-access admins migrate to super_admin without changing credentials. Admin has content CRUD/publication plus student directory/approvals and own password settings. Super admin retains full native CP access, audit log and administrator creation. Stored Statamic super flags/groups never override the application role.

Registration collects student ID, first/last/optional middle name, email, year and section, plus a confirmed strong password. Unverified drafts use encrypted payloads in a dedicated relational table; they do not create users/students or enter the admin queue. Codes are random six-digit values stored only as hashes, expire after ten minutes, allow five wrong attempts, and cannot be reused to create another account. Resends rotate the code, enforce a 60-second cooldown and five sends per email/hour. Separate IP limits protect start/verify/resend, and a honeypot rejects simple bot submissions. Old unverified drafts can be pruned after 24 hours.

Successful OTP creates an email-verified but inactive pending student and clears the draft payload/code. It does not authenticate the student. Only an active admin/super admin can approve/reject an email-verified pending student in native CP Utilities. Decisions lock the row, require a rejection reason, refuse repeat reviews and write an audit in the same transaction. Student login/portal/grade reads require approved status and active account. Legacy trusted accounts remain approved; trusted operator provisioning remains available through the CLI.

Student data, verification records, approval metadata and audit history remain MySQL-owned and never become CMS collections. OTPs are never returned by application HTTP responses. Production/local normal registration rejects log/array/fallback mail drivers instead of claiming a code was delivered. SMTP/provider setup is required for real delivery; automated checks use fake mail and a private test-only mailbox. No provider credentials were supplied at implementation, so live inbox acceptance remains outstanding.

Native CP uses the shared login, including an auth-expiry redirect alias. Full role/registration operations are documented in REGISTRATION.md and README.md. No grading representation, ownership, public assets or frontend theme is changed.

## ADR 017 - Compact registration and editable public introductions (2026-10-27)

Owner requested smaller registration fields, balanced rows, input icons/placeholders and consistent Sign up terminology. Inputs match the sign-in height (44px). Names use three columns on larger screens; student ID/email, year/section and passwords use balanced pairs, with wider fields stacking on narrow screens. Registration allows only First year through Fourth year, enforced by the server as well as the dropdown. The OTP form remains a separate step shown after successful registration submission. Email verification, approval and role/privacy checks are unchanged.

Homepage announcements/events/news use small monoline category icons and short empty states. About title/summary now come from the published Pages entry with slug about. Published Pages entries with slugs programs/faculty/news configure their public listing title/summary/body; programs/news also configure their homepage section title/summary. Matching collections still own individual entries. Public controllers continue using application reader contracts and DTOs; no raw CMS objects reach React. Draft/release/expiry/archive/audience filtering remains authoritative. No new collection, table or role is introduced.

## ADR 018 - Shared-hosting deployment baseline (2026-10-27)

The owner requested a production deployment audit and blueprint for standard shared hosting. The dependency lock currently requires PHP 8.4.1+ even though the root constraint and initial specification allow 8.3; deployment must satisfy the lock on web, CLI and cron. No dependency downgrade, hosting purchase, license purchase or live deployment is authorized by this documentation task.

MySQL/MariaDB PDO options now explicitly disable persistent connections and bound connection establishment with DB_CONNECT_TIMEOUT (default five seconds). The existing strict utf8mb4 configuration and SSL compatibility branch remain. No query timeout, connection pool or provider quota bypass is implied.

The documented baseline uses a public-only document root, private environment/content/storage, file cache, encrypted database sessions, synchronous jobs, disabled production Stache watcher and sequential warming during maintenance. Existing production content and mutable CMS schemas must survive code uploads. Statamic response caching remains disabled; identity/approval/academic records stay relational with current role and grade-privacy enforcement. Templates require target-specific values and server verification. See SHARED_HOSTING_DEPLOYMENT.md for split-public_html fallback, permissions, bounded optional queue cron, acceptance and rollback.

## ADR 019 — Student profile photo upload with client-side optimization (2026-10-20)

Owner requested profile picture upload on `/student/profile` optimized to eliminate upload delays.

- Client-side optimization (`resources/js/lib/image-optimizer.ts`): Crops center 1:1, resizes to 400×400px, and encodes to WebP at 0.85 quality in milliseconds using HTML5 Canvas. A 5–15 MB raw camera photo is reduced to ~30–50 KB before transmission, eliminating network bottlenecks and submission lag.
- ProfileAvatarEditor component (`resources/js/components/student/ProfileAvatarEditor.tsx`): Supports drag-and-drop or file picker, instant local preview, size savings indicator, save/cancel controls, and photo deletion.
- Persistence: Nullable `avatar` string column added to `users` table via migration `2026_10_20_000002_add_avatar_to_users_table.php`. Files stored in `storage/app/public/avatars/`; old avatar files removed upon replacement or deletion.
- Integration: `HandleInertiaRequests` shares `avatar` in `auth.user.avatar`. `PortalLayout` header reflects the uploaded avatar in the navbar profile circle.
- Statamic readiness: Academic records and identity remain strictly in Laravel Eloquent/MySQL; Statamic readiness is fully preserved.

## ADR 020 — Student fines, manual entry (2026-10-27)

Owner requested fines management for administrators, with spreadsheet import to follow later; for now entry is manual. Fines are student records, so they live in a relational `fines` table in MySQL (never a CMS collection), like grades.

- Schema: `fines` (student, violation, amount `decimal(10,2)`, issued date, status `unpaid|paid|waived`, settlement date, receipt/approval reference, admin-only notes, `source manual|import`, updated_by). `source` lets a later import be told apart from manual entry; only `manual` is written today.
- Administrators (admin and super_admin, per ADR 016) manage fines in a native CP utility, "Student fines" (`/cp/utilities/student-fines`): totals (unpaid amount, students with unpaid fines, collected), search by name, student number or violation, status filter, record and edit forms. The College overview utility shows the same totals. Students are matched by institution-issued student number. Fines are never deleted; waiving cancels one. Every create/update writes a `fine.created`/`fine.updated` audit entry with amount and status change in the same transaction. Settlement date defaults to today and is cleared when a fine is reopened.
- Students (`/student/fines` and a dashboard card) see only their own fines. Identity comes solely from the authenticated user (`StudentFines`); admin notes are never sent to students.
- No upload control is shown until the import is built (no fake controls, ADR 002). The planned import should preview rows, report unknown student numbers and duplicates, and commit in one audited transaction.

No CMS ownership change; fines never enter Statamic content.

## ADR 021 — Single CMS admin and Laravel super administration (2026-10-28)

The owner requested Statamic's free single-user CMS setup, with only `admin` entering `/cp` and `super_admin` moved to Laravel. This supersedes ADR 015/016 references to super-admin CP access and the earlier prohibition on a separate administrative surface for this role. No role is removed or added. Application super administrators cannot access CMS read/write routes, and CMS administrators cannot access `/super-admin`.

Statamic Core is used with Pro disabled. A scoped Eloquent CMS account model and repository include only role=admin; students and Laravel super admins are not CMS identities and cannot be resolved by CMS ID, email or current-user conversion. Core's single CMS identity receives native super permissions, which do not grant the application super_admin role. Native CMS account/role/group creation routes are blocked. Statamic's original CountUsers middleware and license checks remain unchanged. A unique generated database slot enforces one admin account, including inactive accounts; a migration refuses existing duplicates without deleting users.

Login directs admin to /cp, super_admin to /super-admin/dashboard and approved students to their portal. Laravel Blade pages provide super-admin overview, read-only student directory, approvals, fines, audit log, staff provisioning and own-password settings. Shared AdministrationQueries, ReviewStudentRegistration, SaveFine and ProvisionStaffAccount services contain the relational rules; CMS and Laravel presenters reuse those services and shared Blade partials. Only the Statamic provider owns native editorial overview queries. Student grade ownership and existing visibility filters are unchanged.

An explicit environment-configured StaffAccountSeeder can bootstrap the CMS admin and Laravel super admin. There are no hardcoded credentials; unconfigured seeding creates nothing, repeat seeding does not change passwords or reactivate accounts, and quota checks apply to all staff provisioning. CLI provisioning remains available to trusted operators under the same quota. No real account identities or credentials were supplied for this task, so none are invented or seeded into the application database.

Public content continues through application contracts/DTOs and the replaceable reader binding. Statamic is not uninstalled and a second editorial editor is not built. Existing database fallback reads the legacy snapshot only; later removal must migrate current CMS content and replace write operations before package/provider removal. See ADMINISTRATION.md for operation and removal boundaries.

## ADR 022 — Database preflight before account provisioning (2026-10-28)

The owner reported a dashboard SQLSTATE 42S02 because the local application database lacked the fines table. Isolated fresh-database tests had passed, but only the latest single-admin migration had been applied to the application database, leaving older avatar/fines migrations pending. All reviewed pending migrations are now applied without resetting accounts or data.

`php artisan ccs:check` performs a read-only pending-migration and required module schema check. It returns nonzero and names missing tables/columns or migrations, directing the operator to normal `migrate`; it never performs automatic migration or returns fabricated empty fine totals. Staff provisioning, StaffAccountSeeder and trusted CLI account creation refuse incomplete schema before creating accounts. Installation/deployment docs require this check after all migrations and before seeding/opening the app.

Verification distinguishes real local HTTP/schema checks from isolated SQLite/MySQL regression and browser fixtures. Existing roles, CMS isolation, academic ownership and user passwords remain unchanged by the repair.

Schema lifecycle tests also exposed a SQLite rollback error in the registration migration: its approval_status index must be dropped before its column. The down migration now explicitly removes that index. No rollback is performed on the application database.

The local public storage link was also missing. Initial setup now documents storage:link for approved student avatars, and the local link exposes only storage/app/public. A temporary file round-trip verifies PHP disk writes and HTTP reads without modifying student profiles or private storage.

## ADR 023 — Dedicated Laravel fines staff (2026-10-28)

The owner explicitly requested a separate account/role for listing student fines or school debts, visible to admin and super_admin. Inspection found no existing finance/fee/fines staff role. Add the canonical application role `fines`; it is not an administrator or a CMS identity. The existing one-CMS-admin constraint and repository filtering remain unchanged. Role expansion is an additive migration; rollback refuses to remove a role while fines accounts still exist instead of deleting or promoting them.

Active fines staff sign in at the shared /login and land on Laravel /fines. They can search/list/create/edit manual fines, mark paid/waived or reopen unpaid, and change their own password. Deletion remains disabled. Student selection exposes only names and student numbers required for fines work. Fines staff cannot enter /cp, /super-admin or /student, read grades or the full student directory/audit log, approve registrations, or create/promote accounts. Stored CMS super flags do not override these boundaries.

All three staff roles use the existing SaveFine, SaveFineRequest and FineReports rules through explicit canManageFines authorization, preserving amount/date/student validation and transactional actor audits. There is one relational record source, not copied balances. Admin and super_admin see the same entries through their current interfaces; students see only their own entries and never staff notes. No new fine approval, online payment or spreadsheet-import workflow is introduced.

Laravel staff pages share the application-owned administration Blade shell and partials. Super admins can provision fines staff through Staff accounts; trusted CLI and optional environment seeding also support the role. A requested local fines account is seeded with a generated password and a local .test identifier; existing admin/super-admin identities and credentials are preserved. Credentials are delivered in the task handoff, never committed to source or docs. Student registration still hardcodes student and cannot request a staff role.

## ADR 024 — Portable Docker development with SQLite (2026-10-28)

Owner requested portable dependencies, migrations and SQLite for Windows/WSL and Kali collaboration, with only CMS admin, fines staff and super admin seeded. This permits SQLite as the Docker development database while preserving MySQL native/shared-hosting support and the relational/editorial boundary.

The root Dockerfile builds PHP 8.4/Apache with required extensions, Composer-locked Laravel/Statamic and Node 22/npm-locked frontend assets. Compose exposes only loopback port 8080. No local vendor/node_modules, .env, database dump, SQLite file or uploads are included in image builds. Application code updates use an image rebuild. CMS content and mutable schemas remain source bind mounts; SQLite and application storage use separate persistent Linux volumes. SQLite WAL/foreign keys/busy timeout support bounded local concurrent requests, not a multi-host database.

First startup creates an installation-specific application key and three strong staff passwords in private volume storage, applies every migration, runs ccs:check, and calls the existing idempotent staff seeder. No student/grade/fine/demo editorial data is seeded and no host database is converted or reset. Native credentials remain unchanged. Staff seeds retain application role boundaries and the one-CMS-admin quota. Pro remains off and native CMS assets are installed from the existing licensed package distribution.

Teammates share Git source and lock files, not credentials or concurrent SQLite volumes. Each clone bootstraps independently. Moving existing state requires a stopped, paired SQLite/storage backup plus CMS source files and the original app key. CLI commands run as www-data. PHPUnit commands explicitly override the Docker DB_DATABASE and infrastructure drivers to avoid touching application data. README and DOCKER.md cover installation, operation, team updates, backup/restore and limitations.

## ADR 025 — Focused Statamic admin workspace (2026-10-28)

The owner requested a simpler Statamic dashboard/navigation with only implemented features and reliable navigation. The overview previously linked Announcements/Events to collections.entries.index, which is a JSON listing API rather than the native collection page. Links now use collections.show. Browser acceptance must click the visible links, not only request routes directly.

The normal sidebar contains Overview, seven approved website collections, student approvals/directory/fines, and own account settings. Shared configuration supplies labels/descriptions to the sidebar and overview. Overview uses existing authorized student counts plus approved editorial drafts/recent entries; financial totals stay on the fines page. No generic developer/configuration summaries appear on the dashboard.

Unused structural/configuration panels are removed from the sidebar. Existing links to those panels return safely to Overview; their writes are denied by application middleware. Native publish-form metadata and runtime requests remain allowed. A dormant native collection-blueprint show route references a missing controller method in the installed package; it is outside the supported workspace and now returns to Overview rather than executing that developer route. No vendor source is patched. Native personal preferences and licensing remain accessible; Pro is not enabled and single-CMS-user/license middleware is unchanged.

Native collection/entry editors and shared Laravel student/fine/password services remain authoritative. Public URLs, publication rules, academic ownership and the admin/super_admin/fines/student boundaries do not change. The CP is not replaced by a second CMS, and application styling remains scoped to its own utility content.


## ADR 026 — Reproducible local Docker seed credentials (2026-10-29)

The owner requested that credentials documented in README work for teammates after Docker startup. The Docker example now explicitly supplies the three documented local development passwords for first-time seeding. This supersedes ADR 024's unique-password default for the unchanged example only. Blank values still generate random passwords; custom values remain supported. Native MySQL seeding has no new defaults.

Existing accounts and volumes are preserved: bootstrap and StaffAccountSeeder never reset passwords or reactivate accounts. The credentials helper now verifies saved bootstrap passwords against current account role, sign-in eligibility and password hashes before displaying them, and returns nonzero for stale/unavailable accounts. No database resets, account privilege changes, additional CMS users or production defaults are introduced.

## ADR 027 — Separate native and Docker development sessions (2026-10-29)

Investigating reported CMS login failures reproduced a cross-installation session conflict: both local servers used the same session cookie name on 127.0.0.1. Browser cookies are shared across ports, so signing in on Docker replaced the native session cookie and visiting native /cp returned to /login. Compose now explicitly sets SESSION_COOKIE=minsuccs-docker-session, preserving the native cookie name. This fixes the reproduced session loss; it does not make different database passwords interchangeable or prove the cause of every invalid-credentials response. No account password, application key, database or role boundary is changed.

For continued diagnosis, only APP_ENV=local shows the current Docker/Native setup on the login page and logs rejected sign-in reasons with server and database driver. No email, password, session token or account identifier is logged. Public errors remain generic, existing eligibility checks/rate limits remain enforced, and production has neither the development label nor this diagnostic log. This supports tracing the next reported failure without resetting accounts or weakening authentication.

## ADR 028 — Align native CMS screen actions with the supported workspace (2026-10-29)

The owner reported being returned to Overview while adding CMS content. The simplified sidebar had not removed native configuration cards on empty collections or the blueprint editing action in entry editors. Those links led to intentionally blocked structural routes and therefore returned to Overview. A read-only Docker browser audit confirmed that the actual Create Entry link opens all seven native editors; configuration and entry creation must remain distinct in tests.

An application listener for Laravel PreparingResponse adjusts the native Inertia response before serialization: collection pages hide collection/blueprint configuration controls, and create/edit entry screens hide blueprint editing. Native entry creation, editing and publication remain enabled. The same flags apply to full-page and Inertia navigation responses. Structural writes and the one-CMS-admin gate remain enforced; no vendor code, license checks or content ownership is changed.

Regression checks include real collection-link clicks, draft saves across all seven approved collections, news editing/publication and existing backend publication/archive/delete/privacy tests. Tests use isolated relational/CMS fixtures; the running Docker application's content and accounts are preserved.

## ADR 029 — CMS-authored public website and editorial images (2026-10-29)

The owner requested faculty photos and analysis of CMS/public-page parity, then explicitly required dean photo/message and removal of static website content. Native Statamic Core Assets fields now manage faculty portraits/positions, collection covers and gallery albums. A native Website settings global set owns university/college identity, logos/background, homepage copy/buttons/quick links, dean details, statistics, contact, navigation and footer. Page and listing introductions remain authored in Pages. Functional UI labels stay in the application.

Application-owned ImageData, extended ContentData and SiteContentReader/SiteContentData normalize public output. React and public controllers receive no Statamic objects. Disabled dean content and statistics are filtered before public props are serialized. Entry draft/schedule/archive/audience/expiry rules remain authoritative. Event end times, previously stored without public DTO output, now reach the detail page with start/end time and venue.

The only writable media container is ccs_media, on an isolated public editorial disk under storage/app/public/editorial. Native container validation enforces raster image type, extension, size and dimensions; middleware scopes runtime asset references to that container and denies other CMS roles. Application Gate denials hide asset-container/folder configuration and move/rename actions while allowing native upload/selection/metadata/crop/delete operations for public editorial assets. No vendor, license or native user-count checks are bypassed. Private academic files and student avatars are outside this disk.

The existing supplied logos, campus photo, dean portrait/name and owner-provided statistics are migrated as initial CMS values. Lorem ipsum is removed; dean display starts disabled until an approved message exists. ccs:initialize-website copies missing supplied images without overwriting files and initializes existing public page copy once, preserving published entries and drafts with matching slugs. Docker runs it during startup. It does not create sample faculty, student, fine, news or event records. Website settings saves are immediate and audited; collection publication still uses the native workflow.

Globals/entries and their uploaded images must be preserved and moved together. The later pure-Laravel migration must export current globals, media and references and replace SiteContentReader; the legacy database snapshot is not a silent duplicate settings source. Documentation records the CMS/public-field mapping, setup, upload limits and the fact that this public asset library does not make files private when an entry is unpublished.


## ADR 030 — Homepage people photo and responsive public layout (2026-10-29)

The owner requested the supplied public/images CCS models on the right of the homepage, framed at the waist with a seamless lower edge and professional mobile presentation. An optimized transparent WebP derivative preserves the original; a CSS alpha mask fades the crop into the existing campus background. Desktop uses two columns and narrow screens stack the photo after the introduction/buttons. Mobile spacing, touch targets and scrollable navigation are refined.

The photo remains editorial content in Website settings, normalized by SiteContentReader into the existing image DTO. Clearing the selection hides it; initialization copies only a missing derivative and preserves owner assets. No roles, academic records, grade privacy, publication rules or CMS ownership boundaries change.


## ADR 031 — Live Docker development (2026-10-29)

Owner requested automatic local updates. The default Compose override bind-mounts application source and starts Node/Vite with polling for Windows/WSL. A shared named hot-file volume connects Laravel to Vite without altering native public/hot. PHP edits apply on the next request; React/CSS use hot reload. Database/storage volumes and CMS boundaries remain unchanged. Dependency/Dockerfile changes still require rebuilding. Explicit -f compose.yaml retains the image-only runtime.


## ADR 032 — Public presentation and mobile statistics alignment (2026-10-29)

Owner requested aligned Staff/Students/Years on mobile and improved public UI while preserving the CCS theme and avoiding excessive icons. Statistics now use three equal centered columns, consistent label/value order, responsive tabular numerals and subtle dividers. Decorative statistics and homepage heading icons are removed. Public sections use consistent heading/link placement, touch targets and a compact two-column mobile footer. CMS values, campus imagery, academic ownership and role boundaries are unchanged. Browser checks cover equal statistic alignment and public pages across mobile/tablet/desktop.


## ADR 033 - Replay statistics counters on viewport entry (2026-10-29)

Owner requested counter animation on every visit and scroll return. The existing viewport observer remains active and resets counters offscreen, replaying from zero to the CMS target when at least 35 percent visible. Reduced-motion users receive final values immediately. Existing Website settings Statistics Label/Value fields remain authoritative; no academic count queries or new CMS editor is added.


## ADR 034 - Homepage bulletin presentation (2026-10-29)

Owner requested a restrained announcements/events section with subtle effects and minimal icons. A focused CollegeUpdates component uses one divided surface, clear headings and short functional empty states. Viewport entry triggers a brief staggered fade/slide; reduced motion is respected. Existing ContentCards render published records and existing listing URLs remain unchanged. Section title remains CMS-authored; publication/privacy and academic boundaries are unchanged.


## ADR 035 - Visible statistics count-up and repeat motion (2026-10-29)

Owner reiterated that every viewport return must show zero-to-target counting with motion. Counters hold zero for 250ms, count for 2.6 seconds and use floor rounding so small targets keep visible intermediate steps. Numbers have a subtle 650ms upward entrance. The observer resets only after the section leaves the viewport, avoiding flicker around the entry threshold. Reduced-motion behavior and CMS labels/targets remain unchanged. Scroll replay and navigation-back behavior are checked on the running Docker application.


Counter visibility follow-up: viewport observation excludes the top/bottom 20 percent so counting starts in the reading area rather than prematurely at the screen edge. Verified with the browser default motion setting and a recorded two-replay Docker session.


## ADR 036 - Discrete 300ms counters with motion blur (2026-10-29)

Owner requested visible 300ms pauses between counting changes and motion blur. This supersedes the continuous-frame timing in ADR 035: zero is held for 300ms, then targets are reached in up to ten 300ms steps. Small targets advance one by one. A keyed number span replays a 220ms blur-to-sharp upward transition on each update. Timers are cancelled when leaving the reading area. CMS targets/labels and reduced-motion behavior remain unchanged. Browser timestamps verify discrete updates and repeated scroll runs.


## ADR 037 - Shared page motion, real loading skeletons and scroll counter detection (2026-10-29)

Owner reported missed counter triggers and requested scroll effects/loading skeletons across application pages. Counters now measure bounding rectangles on captured scroll, resize and pageshow, coalesced with requestAnimationFrame; a ResizeObserver handles layout changes. Existing 300ms steps and blur remain. Shared public assets apply repeat viewport entrances on public/auth/student and Laravel staff pages, without changing native Statamic editors. Reduced-motion and focused forms remain readable. Initial React loading and pending GET navigations show a shared skeleton, cleared by completion/cancellation without artificial delay. Static asset versioning prevents stale experience scripts. CMS/private records and role boundaries are unchanged.


## ADR 038 - Automatic skeletons from rendered components (2026-10-29)

Owner requires skeletons to match actual components, include newly added UI automatically and show no loading text. A measured clone of the rendered application shell supplies the placeholders, with text/image/field geometry retained. IDs, event handlers, text values and interactive nodes are removed or neutralized; the result is aria-hidden and inert within a status container. No route-specific mock layouts are maintained. Pending GET requests use the current component structure; initial placeholders become available once real structure exists, while visible images/fonts are pending. No artificial loading delay is added. Old skeleton nodes are removed after readiness; native Statamic editors retain their own loading UX. Tests add a new UI block and verify automatic placeholders without exposing text or fields.


## ADR 039 - Consistent scroll motion across application content (2026-10-29)

Owner requested the shared scroll motion pass after dynamic skeleton work. Content blocks use a 620ms fade/rise with transient blur and bounded 65ms sibling staggering. Parent blocks containing animated descendants do not receive a second transform. Effects replay on viewport return and resume after loading clears. Newly mounted components are discovered automatically; focused forms and reduced-motion preferences avoid movement. The bulletin uses this engine instead of duplicate viewport animation logic. Application theme, permissions and native CMS UX remain unchanged.


## ADR 040 - Pure measured skeletons and dual-runtime motion verification (2026-10-29)

Owner reported solid UI in authentication skeletons and scroll effects missing locally/in Docker. Placeholder overlays now draw neutral geometry from text ranges, foreground media, controls and existing panel borders; original DOM, colors, gradients and interactive elements are never copied. Decorative backgrounds are omitted. Scroll/resize measurement supplements viewport observation, with replay deferred until real page content is visible. Counting also waits for this readiness event.

A reproduced localhost:8080 CORS failure blocked Vite modules because only 127.0.0.1 was allowed. The configured app origin and its matching loopback alias are now permitted. Public assets/images are mounted into Vite and watched for full reload, preventing old external motion scripts from remaining in open development tabs. Existing database/storage and CMS/role boundaries are unchanged. Verification covers real pending login/signup skeletons and actual animation transforms on Docker 8080/native 8000, plus localhost aliases and live script reload.


## ADR 041 - Main-branch Hostinger deployment preparation (2026-10-29)

Owner explicitly requested deploying GitHub main to the supplied Hostinger SSH account and automatic production migration of pushed code. This authorizes a main-branch deployment workflow, superseding the older phase1-only delivery preference for this task. SSH authentication and the supplied ED25519 fingerprint were verified. The default CLI is PHP 8.3; /opt/alt/php84/usr/bin/php supplies verified PHP 8.4.27.

A pinned-actions workflow builds/tests a secret-free artifact, uploads using host-key-checked SSH, serializes deploys, takes paired database/filesystem backups, preserves mutable CMS state, applies pending migrations and verifies public/private routes. Private versioned releases and persistent shared content/storage remain outside public_html. Production CLI/HTTP wrappers agree on the fixed public root. Three-way CMS schema checks reject conflicting server/code changes instead of replacing owner edits. Production data is not copied from local databases and no development users/passwords are seeded.

The owner subsequently identified cyan-lemur-579967.hostingersite.com. Its public placeholder was backed up privately. A dedicated restricted public deployment key was added while preserving existing SSH keys; dedicated-key authentication is verified. The private key remains outside Git and was encrypted into the repository's HOSTINGER_SSH_KEY Actions secret using GitHub's public key. HOSTINGER_URL is configured. The domain-local PHP handler provides verified web PHP 8.4.27 without changing the hosting plan's default runtime; temporary probes were removed. The production template explicitly prioritizes index.php over Hostinger placeholder files.

Production database creation/configuration still needs authenticated Hostinger panel/API access or dedicated database credentials. No production database or private application environment has been fabricated. HOSTINGER_APP_ROOT remains unset so deployment stays inactive until prerequisites exist. The public site still displays the hosting placeholder. No completed live deployment is claimed. Native CMS, roles and grade-privacy boundaries remain unchanged.


## ADR 042 - Public website launch before database provisioning (2026-10-29)

The owner explicitly requested making the website live immediately while production database access remains pending. An environment-controlled public-only launch serves the existing Laravel/Inertia public pages from Statamic files with private file sessions/cache. Global middleware blocks all non-public routes and mutation methods before authentication/session work, returning a clear temporary portal notice. This does not substitute SQLite for production MySQL or create development accounts. Portal access remains disabled until production MySQL and SMTP are configured.

The deployment helper validates this mode, skips database backup/migrations only in public-only mode, still backs up editorial/filesystem state, and verifies public pages and the expected portal-unavailable status. A recorded portal deployment cannot be silently downgraded. Once production services are ready, disabling CCS_PUBLIC_ONLY restores the standard MySQL backup/migration/check deployment. Roles, grade privacy and native CMS ownership remain unchanged.

Live public acceptance: HTTPS/public routes, supplied media and desktop/mobile Chromium checks passed. Hostinger static delivery required explicit 755/644 permissions for public directories/files and traversal-only 711 permissions on ancestors of approved public media; private siblings and secrets remain restricted. These permissions are enforced by the deployment script.


## ADR 043 - Dedicated production database configuration and migrations (2026-10-29)

The owner created the dedicated Hostinger database/user u337314102_minsuccs and supplied its password for private production configuration and migration. Authentication and database identity were verified using the local MySQL connection; the hosting server is MariaDB 11.8.9. The previous empty database was backed up privately alongside configuration/editorial state. All ten migrations applied successfully and ccs:check reports no missing schema or pending migrations. The production application key was preserved; no development accounts or local database rows were seeded/imported. Secrets remain outside Git and the public document root.

Database deployment is now independent of portal availability: configured production MySQL triggers private SQL backup, migrations and readiness checks on every deployment even while CCS_PUBLIC_ONLY remains true. Missing credentials are permitted only for the public-only pre-database launch; portal deployments without MySQL credentials fail. SMTP/portal activation remains pending and existing public-only access restrictions remain in effect. Native CMS ownership, roles, academic separation and grade privacy are unchanged.


## ADR 044 - Owner-authorized development CMS identity on production (2026-10-30)

The owner explicitly requested that the production admin match the development account, superseding the earlier no-development-account bootstrap restriction for this one CMS admin only. The private Docker development configuration supplied the existing admin identity and password to the standard ProvisionStaffAccount service over verified SSH stdin. A private SQL backup preceded creation. Production now has exactly one active, verified admin; its password was verified against the supplied development configuration without printing or committing credentials. No super_admin, fines or student accounts were copied. SMTP delivery and public-only portal activation remain pending. The one-Core-admin constraint, audit trail and academic ownership boundaries remain unchanged.


## ADR 045 - Production Gmail SMTP and portal activation (2026-10-30)

The owner supplied a Gmail sender and App Password to configure production email and complete the previously requested portal setup. Gmail SMTP authentication with required STARTTLS on port 587 succeeded. A single clearly identified production setup email was submitted through the actual Laravel mailer to the owner-provided sender address and accepted by Gmail; inbox receipt is not independently confirmed. Private environment backups preceded changes and credentials remain outside Git and the public document root.

CCS_PUBLIC_ONLY is now false and encrypted database sessions are enabled. Live Chromium verification confirmed native CMS administrator sign-in, announcements editor access, denial of the separate super_admin area, logout and the visible public registration form without JavaScript errors. No student or academic test record was created. OTP delivery still precedes explicit administrator approval; pending/rejected students remain unable to sign in. The one-Core-admin quota, academic privacy and editorial ownership boundaries remain unchanged.


## ADR 046 - Academic program normalization, integrity checks and demo parity (2026-10-30)

The owner requested a professional normalized database in local and production, schema deployment from main and README credential parity for a demo. Read-only production inspection found an already relational academic core plus required framework/CMS tables. Student program labels now move to a dedicated academic_programs catalog with a nullable foreign key; backfill and rollback preserve labels without inventing approved programs. A verified NO PAD binary collation preserves case/trailing spaces consistently with SQLite. Existing profile/directory contracts continue returning the label through the relationship. Session user references gain an ON DELETE SET NULL constraint after old orphan IDs are converted to guest references without discarding sessions. No academic or editorial records are reset.

Database readiness now checks foreign keys and unique keys as well as tables/columns/migration history. Tests exercise populated upgrades, rollback, case/space preservation, orphan rejection, referenced-program deletion, session cleanup and schema drift. Deployment runs both SQLite and disposable MySQL 8.4 suites before production backup/migrations. Docker live development mounts migration/seed files. Native/Docker/production retain separate records and private credentials; the common versioned migrations are applied to production by the serialized main deployment, not by silently redirecting local migrate commands to the live database.

The owner explicitly authorized all three README demo staff credentials on production, superseding the one-identity-only bootstrap exception in ADR 044. The existing admin identity is preserved; super_admin and fines use their separate Laravel workspaces. Staff credentials are aligned with private backups and audit entries, not copied on every deploy. The single-Core-admin constraint, grade privacy, publication rules and native CMS/editorial ownership remain unchanged.

ADR 046 index follow-up: a separate additive migration creates missing leading academic relationship indexes, particularly for SQLite, while reusing existing MySQL FK indexes. Readiness validates these lookups. Upgrade/rollback tests reverse migrations in dependency order before restoring them.


## ADR 047 - Branded, self-contained student verification emails (2026-10-30)

The owner requested MinSU CCS styling and a visible CCS logo in registration OTP emails. The existing mailable now sends multipart HTML and plain text. A restrained green/gold/orange table-based layout uses inline styles, a large selectable code, configured expiry, existing approval requirements and clear unrequested-email guidance. The supplied institutional logo is resized into a compact PNG with a baked-in white background and embedded as a CID MIME part from resources, so it does not depend on remote URLs or unsupported WebP rendering. The original logo is unchanged. Text branding and OTP remain readable if a client suppresses images; no claim is made that all mail apps will display images.

MIME tests verify actual inline PNG bytes, image type, size, white background, HTML/text parity, leading zeros, dynamic expiry and readable no-image fallback. Browser previews at 320px/640px verify logo rendering and no horizontal overflow. OTP generation/storage/expiry, rate limits, session binding, administrator approval, academic privacy and native CMS boundaries remain unchanged.


## ADR 048 - Responsive student and staff workspaces (2026-10-30)

The owner requested consistent, polished workspaces for students, super admins and fines staff, including mobile hamburger navigation. A shared scoped stylesheet now provides restrained CCS green/gold styling, a persistent desktop sidebar, compact header, readable dashboard summaries and mobile record cards. Students use an accessible Radix Sheet; Blade staff pages use a native modal drawer with keyboard focus containment, Escape/backdrop dismissal and focus restoration. Role-specific links remain distinct. Inter is served locally with its license.

The student overview links directly to grades, account-owned fine totals and published college updates. Existing profile, grades, fines, settings and editorial services are preserved. Super-admin fines reuse the established fines workspace and validation rather than a second form implementation. Academic authorization, server-enforced grade privacy, the single native CMS administrator and editorial ownership remain unchanged; no migration or production data changes are required.

Isolated browser checks cover desktop, 390px and 320px layouts, drawer keyboard behavior, navigation, financial forms, logout and role separation. Test seeding explicitly clears private staff environment values before supplying synthetic identities.

## ADR 049 - Installable PWA and opt-in college push alerts (2026-10-30)

The owner requested an installable app and push notifications for important information/reminders. A root-scoped service worker, manifest and icons derived from the supplied CCS logo support installation with a generic offline fallback. Only the offline screen and icons are cached; authenticated HTML, Inertia/API responses, academic records and native CMS content are never cached by the worker.

Active approved students can explicitly opt in per browser. Encrypted subscriptions are owned by one account and cannot be silently transferred. Admin and super_admin can schedule or cancel general alerts linking to existing student portal destinations. Alerts contain no private record details and do not create a second editorial source. Native CMS remains responsible for actual published announcements/events. Fines staff cannot dispatch. Server authorization, audience checks, confirmation, rate limits, audit records, recipient eligibility rechecks, expiry pruning and bounded retries protect delivery.

A persistent VAPID pair and minute scheduler are required. Docker bootstrap preserves keys in private storage and starts its scheduler; production uses its existing private storage plus explicit contact and cron setup. Setup, browser limitations and at-least-once recovery semantics are documented in docs/PWA_NOTIFICATIONS.md. Roles, academic privacy, editorial ownership and native single-admin Statamic boundaries remain unchanged.

## ADR 050 - Password visibility controls for registration and login (2026-10-30)

Owner requested eye icons on account creation and sign-in. Registration password and confirmation each have an independent show/hide button; the existing login toggle now uses the same 44px target and accessible pressed/control attributes. Fields start masked, keep their values and autocomplete behavior, and toggles never submit the form. Existing form layout, validation, OTP/approval, roles and Statamic/academic boundaries are unchanged.

## ADR 051 - Owner-requested local demo student (2026-10-30)

Owner explicitly requested a sample student to inspect the student dashboard. A one-time trusted CLI seed created a clearly synthetic Demo Student profile (DEMO-STUDENT-001) in the guarded local Docker SQLite database, with an active/approved student identity, generated password and account.provisioned.cli audit record. No academic grades, fines, editorial records or existing accounts were changed. Credentials were delivered in the session and are not committed. This is not a default/bootstrap seed and does not change public OTP/approval requirements, production accounts, roles or Statamic boundaries.

## ADR 052 - Actionable browser push registration failures (2026-10-30)

Owner reported the browser error Registration failed - push service error. Read-only Docker checks validated configured VAPID key format and confirmed zero saved subscriptions, so device registration had not reached the server. The UI now distinguishes browser/provider failures from permission and server-save failures, gives Brave-specific push-service settings guidance, subscribes through the active worker, skips a redundant permission prompt when already allowed and restores usable controls after errors. Browser preferences and notification consent are not changed by the application. Regression checks reproduce provider rejection without creating a real subscription or sending alerts. Existing keys, delivery/privacy rules, academic ownership and native Statamic boundaries remain unchanged.

## ADR 053 - Quiet loading feedback for background and fast requests (2026-10-30)

Owner reported that skeletons appeared too often while fetching or pressing buttons. Inertia 2 fires start/finish events for prefetch requests as well as navigation; the former all-GET listener incorrectly treated these as page loads. Only foreground, full GET visits to a different pathname now request the global skeleton. Prefetch, async/partial reloads, same-page filters and form mutations keep the current page visible. Finish events only clear visits that actually requested page loading, so unrelated background completion cannot clear a pending navigation.

A 300ms cancellable grace period prevents skeleton flashes on fast navigation and cached initial assets, without delaying requests or adding a minimum display duration. Initial markup no longer declares a loading state before the script decides it is necessary. Completed navigation reveals usable content without waiting again for page images/fonts; initial asset readiness and measured placeholders remain supported. Full-document GET links use the same delay, same-path actions are ignored and back/forward-cache restoration clears stale loading state. Scroll motion, privacy, authentication, CMS/editorial ownership and native Statamic behavior are preserved. Browser checks cover slow prefetch, fast navigation/buttons, genuinely pending skeleton geometry and scroll/count replay.

## ADR 054 - Animate bordered surfaces with their content (2026-10-30)

Owner reported that borders appeared late or were excluded from navigation animations. Actual Docker navigation confirmed the grades notice had zero container animations but an animated description, while the rounded account-settings form was not a motion target at all. The shared motion engine now treats rounded containers with borders on all sides as complete surfaces: frame, background and content receive one animation, and descendant targets defer to that surface. Bordered forms and notices participate automatically. Unframed layout wrappers still delegate to inner content blocks, avoiding nested transforms. Focused forms and reduced-motion users retain stationary content; replay timing, skeleton behavior, authentication, academic privacy and native Statamic/editorial boundaries remain unchanged. Regression checks navigate to Grades and Account settings and inspect the border-owning animation on desktop/mobile.

## ADR 055 - Orange and yellow student dashboard (2026-10-30)

Owner requested a student dashboard mixing orange and yellow with minimal green. A stylesheet scoped to the student workspace and its portaled mobile drawer replaces the dominant green navigation with warm light surfaces, yellow selected states, orange accents and dark readable text. A split yellow/orange welcome panel links to the student profile; grades, fines, announcements and college updates keep their existing data and destinations. Notifications move from a loose content link into the workspace header, retaining an accessible label on mobile. Existing Inter, supplied identity assets, responsive navigation and complete-surface motion remain.

StudentOverview, PortalLayout, the application stylesheet link and the scoped student stylesheet implement the change; staff/CMS/public presentation and semantic status colors are preserved. This is presentation only: no roles, publication rules, database records, academic permissions or grade privacy rules change. Local Docker visual checks cover 1440px, 390px and 320px including the mobile drawer; existing workspace navigation checks verify keyboard behavior and profile access.

## ADR 056 - Manual semester fine reset and preserved history (2026-10-30)

The owner requested end-of-semester fine resets manually triggered in the administrator CMS, with previous fines visible to students. Only the active CMS admin can perform a reset at Student fines > Reset semester fines. The admin identifies the academic year and semester, supplies a reason, explicitly chooses unpaid handling, re-enters their password and types RESET. There is no scheduled reset and no default unpaid policy. Archive all starts current balances at zero without marking unpaid charges paid; carry unpaid archives paid/waived rows and retains outstanding charges in the current ledger.

Relational fine_resets records own immutable semester metadata; existing fines link to a batch instead of being deleted or recreated. Current totals exclude archived rows. Students can read only their own history and semester options; staff notes, reset reason and actor details remain private. Admin, super_admin and fines staff can inspect history but archived rows cannot be edited through any fine-writing endpoint. Staff writes and resets share a lock and transaction. A ten-minute actor-bound encrypted preview detects changed records; repeated submission is idempotent and an academic-year/normalized-semester pair can close only once. Audit logs record each reset. History and fines remain Laravel records, separate from native Statamic editorial storage; roles and grade privacy remain unchanged.

## ADR 057 - School email restriction for public student registration (2026-11-02)

The owner requested that public student sign-up accept only the exact @minsu.edu.ph email domain. RegisterStudentRequest normalizes case and whitespace and validates the domain on the server before creating a draft or sending OTP. Other domains, subdomains and suffix lookalikes are rejected with an actionable email error. The React email field shows the school-address example and accessible instruction. Feature tests cover rejected domains without mail or records, normalization and the existing OTP/approval flow; the browser registration fixture now uses the accepted domain.

Existing accounts, staff authentication, SMTP sender configuration, OTP verification, administrator approval, academic privacy and the native Statamic editorial boundary remain unchanged. No schema or record migration is required.

ADR 057 UI follow-up: registration now checks the school email while typing. A nonmatching domain after @ marks the input invalid with a red border and red accessible instruction; correcting it clears that state and stale server email errors. Sign up and its submit handler block an invalid school address before a request. Server enforcement, OTP/approval, academic privacy and Statamic ownership remain unchanged.


ADR 057 production follow-up: enforce the school domain again before OTP sends and account creation so pre-deployment drafts cannot bypass the policy. A regression test exercises an old non-school draft. Browser coverage verifies live invalid-state feedback, correction and blocked submission on desktop/mobile. The production environment template includes credential-free Brevo settings; the Hostinger runbook uses persistent shared/.env and the installed PHP 8.4 console wrapper. Production credentials and delivery are not changed or verified by this local source preparation. Academic privacy, existing accounts, roles and Statamic separation remain unchanged.


## ADR 058 - Mobile return navigation and student construction screens (2026-11-02)

The owner requested explicit public-site return links on mobile sign-in and registration/OTP/status pages, overview/public-site links in the student workspace, and a school email sign-in example. Existing authorized staff credentials remain accepted.

The owner clarified that My grades and My fines must display "This page is under construction" in the UI only. The React student page renders a construction panel with return navigation for those two sections. Backend controllers, services, record props, authorization, database records and Statamic ownership remain unchanged. This is a visual placeholder, not a backend access restriction. No environment flags are required. Earlier uncommitted backend maintenance flags and their tests were removed.


ADR 058 avatar follow-up: the shared student sidebar footer now renders the current authenticated user's uploaded avatar, matching the header, and falls back to initials when no avatar is set. The same component serves desktop navigation and the mobile drawer. This is a UI-only correction; upload handling, authorization, academic privacy and Statamic boundaries are unchanged.


## ADR 059 - Refined student interface and mobile navigation (2026-11-02)

The owner requested a cleaner, modern student-only interface preserving the yellow/orange theme. Scoped student CSS refines neutral surfaces, card hierarchy, spacing, navigation, avatars and responsive layouts without affecting public/staff/CMS styling. Dashboard grades/fines cards now accurately advertise their UI construction state rather than promise available records. Mobile bottom navigation provides Overview, Updates, Events and Profile, while the existing accessible drawer retains all destinations. Bottom padding accounts for the navigation and device safe area; reduced-motion settings suppress optional motion. No authorization, database, OTP, academic ownership or Statamic boundary changes are made.


ADR 059 owner refinement: remove the mobile bottom navigation and its reserved space; the existing hamburger drawer remains the sole mobile menu. Center the profile card, enlarged avatar, name, role, email and upload controls; institutional details use centered responsive cards. Additional scoped spacing, touch targets and focus styles preserve the clean orange/yellow direction. This supersedes the earlier bottom-navigation choice. Avatar upload logic, backend records, authorization and Statamic boundaries remain unchanged.


## ADR 060 - Faster student navigation feedback (2026-11-02)

The owner requested smoother navigation throughout the student portal. Existing scroll/surface entrances now use a student-scoped 200ms, 6px, no-blur animation with no stagger instead of the shared 620ms treatment. Public and staff motion timing is unchanged; reduced-motion, complete-surface ownership and slow-request loading behavior remain intact. Student menu/dashboard links prefetch on hover or touch with a short ten-second in-memory lifetime; no mount-time bulk fetch or persistent academic cache is introduced. Pending menu links use Inertia's data-loading state for immediate feedback. The grades motion regression follows the owner-approved construction panel and checks the shorter duration. Backend authorization, records, OTP and Statamic ownership remain unchanged.

## ADR 069 - Session, upload and response hardening (2026-11-02)

The owner requested stronger web application security. Review identified client-controlled avatar extensions, missing student/staff stale-password session checks and absent common browser security headers. Avatar uploads now require raster image content and allowed filename extensions, have dimension/byte limits, use random names with byte-detected extensions, preserve the previous image until the replacement is saved, and are throttled. Apache denies script-like paths under public storage. Laravel session authentication validates password-bound web sessions; login binds the hash immediately and password changes preserve the current browser while rotating its session/remember token. Native CMS session checks remain in place. Test identity switching models a fresh browser login without clearing same-user stale-session state.

Dynamic responses/errors now receive baseline CSP (base/form/object/framing), nosniff, same-origin framing, referrer and device-permission restrictions, with no-store/noindex on authentication/private routes. HTTPS production responses receive HSTS; encrypted session storage and production Secure cookies become defaults, with explicit environment overrides retained. This baseline does not impose a script-src policy incompatible with native CMS/Vite. A targeted follow-redirects patch addresses a high-severity dependency advisory; no broad dependency upgrade is included. Roles, released-grade privacy, relational academic ownership and native editorial separation remain unchanged. No production credentials, accounts, data or hosting configuration are changed. Deployment details and limits are documented in docs/SECURITY.md.
## ADR 057 - Inode-safe production release retention (2026-11-02)

The owner requested a live Hostinger inode repair preserving all CCS functionality. Read-only inspection found ten extracted code releases consuming 161,898 inodes and about 2 GB; persistent shared application data used 603 inodes. The deployment script retained every dependency tree indefinitely.

After successful live acceptance, deployments now compact inactive releases into private, verified tar.gz archives. Current and immediately previous releases remain extracted; newer failed releases remain for review. Compaction takes the deployment lock, checks the deployed commit and canonical paths, preserves symlinks without dereferencing shared data, and compares each archive against its source before removing inactive code directories. Standalone operation defaults to dry-run. Existing database/filesystem backups, incoming artifacts, database records, credentials, CMS content, uploads, sessions and active code remain unchanged. Archived code can be restored privately for a reviewed rollback; database rollback remains separate. Statamic remains the native editorial CMS, with existing roles and academic privacy unchanged.

Live verification: eight inactive releases were archived and compared successfully. CCS deployment usage fell from 162,571 to 33,379 inodes (129,192 freed), and approximately 2.3 GB to 1.1 GB. Shared content/schema/uploads and environment checksums remained identical. Schema readiness, public/auth pages, protected-route redirects and blocked private paths passed. Six existing deployment tests passed with 23 assertions; isolated server fixtures also verified dry-run, archive restoration, shared symlink preservation, repeated compaction and deployment-lock exclusion. The workflow integration is prepared locally; no Git push or full application redeployment was performed.

## ADR 058 - Owner-requested removal of inactive server artifacts (2026-11-02)

The owner explicitly requested deleting verified unused CCS server files while preserving current functionality. Nineteen incoming/release archives were copied outside the repository to C:/Users/escar/Music/minsuccs-server-backups/20261102-214837 and every download matched its remote SHA-256 manifest. The inactive previous release was archived and compared against its extracted tree before removal. Eight older release archives, nine inactive incoming packages, the inactive extracted previous release and the consumed staging deploy script were then removed from the server under the deployment lock.

For this one-time resource reduction, only active release 20261031T034715Z-433a55a94e39-16643 remains extracted. The immediately previous release remains as private release-archives/20261030T025600Z-0d0096fb2807-5661.tar.gz; restoring it requires extraction and a reviewed rollback. The active incoming package and all database/editorial/configuration backups remain on the server. The ordinary compaction helper still retains two extracted releases on future deployments. No package removal or changes to active application code, public assets, shared content, CMS schemas, uploads, environment credentials or academic records were performed. Other hosted projects were not changed.

Live verification: CCS deployment usage fell from 33,379 to 17,206 inodes and from approximately 1.1 GB to 352 MB allocated disk usage. Active-code/public-assets/content/schema/upload/environment preservation checksums matched. The expected small runtime cache growth during browser verification accounts for six additional shared inodes. Schema readiness and public routes/assets/service worker passed; protected guest requests redirected and private environment/Git/Composer paths remained forbidden. Chromium verified mobile homepage/registration, working images and no horizontal overflow, plus existing admin/super_admin/fines sign-in, workspace routes, denied role boundaries and logout without browser runtime errors. No synthetic student, grade, fine, registration or email was created. Statamic remains the native CMS and academic privacy is preserved. No Git push or full application redeployment was performed.

## ADR 059 - Public update mini banner and footer install control removal (2026-11-02)

The owner requested removing Install app from the public footer and showing a compact orange-to-yellow gradient banner above the navbar when an announcement or event is available. The public controller supplies only the latest public announcement and next upcoming event through the existing application-owned content reader contracts. Each linked title has its corresponding megaphone/calendar icon; both appear when available, and the banner is absent when neither is available. Mobile links stack without horizontal overflow.

Native Statamic remains the editorial owner. Existing publication, release, archive, expiry and audience filters determine eligibility, including when signed-in students visit public pages. No synthetic content, new CMS fields, roles, academic access or data migrations are introduced. PWA installation capability and notifications remain available through their existing mechanisms; only the footer control is removed. Focused backend and browser checks cover visibility, destinations, icons, gradient and responsive placement.
Owner-requested visual refinement: the mini banner continuously cycles an orange/yellow gradient with a soft light sweep. Titles remain stationary. Hover and keyboard focus fade a feathered warm highlight and coordinated dark brown text, with matching arrow feedback. Reduced-motion preferences disable the background loops. This is presentation only; CMS content eligibility and editorial/academic boundaries remain unchanged.


## ADR 060 - Society and homeroom treasurers (2026-11-03)

The owner requested splitting fines staff into society_treasurer and homeroom_treasurer. This supersedes ADR 023's single fines role. Existing fines identities migrate to society_treasurer without changing credentials, activity or records. Society treasurers manage fines for all year levels and sections; homeroom treasurers manage only students whose year and exact section match their server-stored assignment. Missing assignments fail closed. Both retain only fines and own-password capabilities, without CMS, grade, approval, audit-log or account-provisioning access.

FineAccess supplies one student/fine scope for selectors, listing/search/pagination, totals, edit reads and transactional writes. Both the original fine and replacement student are authorized on updates. Homeroom history excludes college-wide reset metadata and out-of-scope records. Archived records remain immutable; only the CMS admin resets semesters. Student ownership and grade privacy are preserved.

Only active super admins provision staff through Laravel Staff accounts. Homeroom year (1-4) and section are required and audited. Existing verified student approvals remain available in the super-admin workspace. CMS identity quota and editorial ownership remain unchanged. Owner-requested demo credentials and scope are documented in README; optional environment seeding preserves existing passwords, activity and assignments. Docker bootstrap supports the legacy credential-file role key. No student or fine fixtures are added to application databases.

The change adds no dependencies, background services, copied balances or extra application tree. Year/section lookups use a composite index and fine tables remain paginated. Existing Hostinger release compaction, backups and privacy controls remain in place. Deployment and actual account verification are reported separately from isolated tests.

## ADR 061 - Public mobile presentation and continuous statistics (2026-11-03)

The owner requested a more polished university public website with stronger orange/yellow emphasis, clearer mobile hierarchy, a narrower mobile navigation drawer, refined sign-in and intentional empty announcements/news views. Public styles retain Inter, supplied campus/department imagery, existing content and routes, with warm framed cards, dark readable headings and compact mobile spacing. The mobile drawer caps at 19rem/86vw, retains scrollable links, focus trapping, Escape and focus restoration. Empty views use category icons and specific search/no-content messages; no sample publications are introduced.

Statistics now use a 2.4-second requestAnimationFrame count-up with a stable number element, replacing ADR 036's ten discrete jumps and keyed blur entrances. Viewport replay, cancellation, accessible final values and reduced-motion final values remain supported. CMS values remain authoritative. These are presentation changes only: native Statamic editorial ownership, authentication, roles, academic separation and server-enforced grade privacy remain unchanged.

Validation: TypeScript and production Vite build passed; focused PHP public/content checks passed (7 tests, 284 assertions). Nine targeted browser checks passed across desktop, 390px and 320px, including the successful desktop layout rerun after a concurrent asset build briefly removed its manifest. Checks cover all public route overflow, empty search, password visibility, drawer width/Escape/focus restoration, continuous intermediate counts and scroll replay. Screenshots were reviewed for mobile homepage/news/sign-in. No deployment was performed.


## ADR 062 - Minimal public editorial layout and square sign-in (2026-11-03)

The owner requested more prominent homepage announcements/events, fewer public icons, plain public copy, a square sign-in form and consistent half-body framing for replacement CMS photos. This supersedes ADR 059 category icons and ADR 061 decorative public empty-state icons. The homepage now uses two spacious editorial columns on desktop and stacked full-width sections on mobile, with larger headlines, summaries, dates and direct reading links. Empty states and public cards use typography and light dividers; functional menu/password/navigation icons remain.

Sign-in uses a square form, inputs and actions with general account wording. Development setup/preview copy is removed from the login presentation and supplied public copy. Existing institution identity and student sign-up remain. Homepage people images use a bounded top-aligned, lower-body crop and a soft fade, independent of uploaded image height. CMS upload instructions recommend faces near the top with minimal headroom; this framing does not detect anatomy and unusual compositions may require editorial cropping. Original images remain untouched.

Presentation and authored copy only: no dependencies, account/role changes, authentication changes, academic records or permissions change. Native Statamic remains the editorial owner and the existing application DTO boundary remains intact. Validation results are reported separately; no deployment is included.

Validation: TypeScript and production Vite build passed, plus 7 focused PHP tests (284 assertions) and all 6 targeted browser cases across 1440px, 390px and 320px. Browser checks cover populated/empty updates, reading links, square sign-in, password visibility, navigation, overflow, reduced motion and stable top-aligned frames for tall/wide image replacements. The 320px CMS case passed on a focused rerun after increasing its fixture-cleanup request timeout; the initial run timed out during synthetic event cleanup. Screenshots were reviewed. No deployment was performed.


## ADR 063 - Soft portal styling, yellow identity and public Manrope (2026-11-03)

Owner clarified that login should have less rounding rather than square corners, requested leading email/password icons and refined mini-banner category icons, a predominantly yellow theme with minor orange, a more elegant font, aligned mobile homepage, a slight people-photo zoom, stronger CCS logo emphasis and Portal in public navigation. This supersedes ADR 062 square login styling and icon removal in the mini banner only. Public empty states remain restrained.

Public pages, mobile public drawer and login use self-hosted Manrope (Latin variable font); authenticated workspaces retain Inter. Login uses a 14px form radius, 8px controls, leading Lucide icons and existing password visibility/validation. Yellow owns the public identity band and banner, with small orange/green accents. Mobile hero content is centered with aligned paired actions and consistent content gutters; announcements/events keep readable stacked editorial sections. Existing CMS people images retain their top-aligned half-body frame with an additional 8 percent zoom. Supplied CCS logos appear larger without alteration. Portal navigation still resolves through the existing server-provided homePath.

Owner also reaffirmed no development/local-development/preview labels anywhere in user-facing page or footer copy. Source content, defaults and error/offline surfaces are checked; technical internal identifiers and actual content-preview workflows are not visitor disclaimers. Existing authentication, roles, CMS publication/ownership and server-enforced academic privacy are unchanged. No deployment is included.

Validation: TypeScript and production build passed with a single 24.84 kB self-hosted Manrope Latin font. Seven focused PHP tests passed (284 assertions), and all six targeted browser checks passed across desktop, 390px and 320px. Checks cover page/footer copy, rounding, field/banner icons, public font, Portal drawer link, navigation, password visibility, overflow and stable zoomed photo framing with tall/wide replacements. Mobile homepage/login and populated updates screenshots were reviewed. No deployment was performed.

## ADR 064 - Campus-led account forms and larger homepage hero (2026-11-03)

The owner requested a more polished university presentation for sign in/sign up, better mobile usability, and a larger, more readable homepage hero while retaining the homepage composition. Account pages now share RegistrationLayout, including email verification/status screens. The supplied campus photograph has a dark green contrast overlay on account pages, clear college identity and an overlapping white form on mobile. This is a scoped exception to earlier light photo washes; the homepage retains its warm yellow wash. Yellow actions, restrained 14px form corners, 8px controls and self-hosted Manrope remain.

Sign-up fields are grouped as Student information and Account security. Below 640px all fields stack, superseding the narrow paired-name/password layout from ADR 017. Larger screens retain balanced three-column names and paired details. Controls are at least 48px high with 16px input text, independent password visibility controls and existing autofill. Sign in does not automatically focus email on arrival, preventing the initial mobile keyboard from obscuring the page. The college website return link remains visible at every size. The homepage uses larger heading/body text, a larger supplied people photo and a lighter campus-image overlay without changing section order or CMS copy.

No dependencies, identity rules, OTP delivery/verification, approval requirements, roles, data contracts or academic permissions change. Native Statamic remains the editorial owner; supplied assets and server-enforced grade privacy are preserved. No deployment is included.

Validation: TypeScript and production Vite build passed, formatting and diff checks passed, and 26 focused PHP tests passed (499 assertions). Fifteen distinct Chromium cases passed across desktop, 390px and 320px, including public layout/navigation, larger hero geometry, account field sizing/font/keyboard access, password visibility and the full isolated registration/email-code/admin-approval/sign-in flow. Desktop and mobile screenshots were reviewed and six account screenshots were refreshed. Browser emulation does not constitute physical-device or live email-provider acceptance. No deployment was performed.

## ADR 065 - Warm account imagery and compact forms (2026-11-03)

Owner approved the account redesign and requested white/orange/yellow photo gradients instead of dark overlays, matching dark green/brown text, 14 percent smaller forms and approximately 10 percent wider desktop image panels. Account cards now use a shared 0.86 CSS zoom; desktop image shares move from 48.72 to 53.6 percent for sign in and from 40 to 44 percent for sign up. Mobile inputs retain an actual 16px font and 48px height after scaling, with compensated password and link targets. Form submission, OTP, approval, identity and academic access remain unchanged.

The homepage model no longer uses an alpha mask. A warm cream background gradient and a separate bottom overlay finish the image against the page, retaining the existing original image, crop, size and layout. This supersedes the model transparency fade and dark account-image exception in ADR 062/064. Changes are presentation only; native Statamic and its editorial/academic boundary remain intact. No deployment is included.

Validation: TypeScript/production Vite build, formatting and diff checks passed. All 12 focused Chromium cases passed at desktop, 390px and 320px, covering warm text colors, 0.86 card scale, widened desktop identity panel, model gradient without a mask, photo geometry, form controls/password visibility, public navigation and overflow. Refreshed account screenshots and homepage hero screenshots were visually reviewed. No backend changes or deployment were performed.

## ADR 066 - Balanced account banners, navigation transitions and hero blend (2026-11-04)

The owner requested separate mobile school/CCS logos, clearer banner hierarchy, a shorter balanced sign-up form, stronger field focus states, and a seamless sign-in/sign-up panel exchange. Mobile logos now sit separately in the top row beside the website return link, with aligned university/college text below. At 360-639px first/last names and year/section share rows; narrower phones retain full-width controls, while password fields remain full width on phones. Tighter group spacing and removal of redundant copy shorten the form. The requested email-verification/approval caption is removed from sign up; actual server verification and approval requirements remain enforced.

On desktop, sign in retains the image on the left; sign up places the image on the right and form on the left. AuthLink uses the browser View Transition API around the existing Inertia GET navigation to move the shared banner/form snapshots; mobile uses a shorter transition with the banner above the form. Reduced-motion and unsupported browsers use normal Inertia navigation. Modified link clicks retain browser behavior. Heading focus follows an animated navigation. The existing loading/motion integration excludes these account-to-account navigations from global skeletons and excludes account sections from competing scroll entrances. No animation dependency is added.

Focused controls gain a warm visible ring, matching label/icon feedback and preserved distinct error styling. Mobile input font/touch sizing and the owner-approved 0.86 form scale remain. Homepage models grow slightly through column allocation and 1.12 image scaling. A single full-width cream gradient covers the lower hero, replacing the portrait-only gradient rectangle so the campus/model base blends evenly; text/actions stay above it and clickable. Original image assets, content contracts, native Statamic ownership, identity/role rules and academic privacy remain unchanged. No deployment is included.

Validation: TypeScript/production Vite build, formatting and diff checks passed. Focused PHP checks passed (26 tests, 499 assertions). All 21 targeted Chromium cases passed across runs at desktop, 390px and 320px: native transition readiness/completion and panel reversal, keyboard heading focus, reduced-motion/unsupported fallback, slow-navigation skeleton exclusion, separate logos/aligned mobile hierarchy, compact rows, textbox focus, password controls, homepage blending/geometry, public navigation and the full isolated registration/OTP/approval/sign-in flow. One desktop CMS login exceeded the existing 20-second wait on the combined run; its focused rerun passed. Account and homepage screenshots were reviewed. No deployment or live email-provider acceptance was performed.

## ADR 067 - Account transition polish and CMS-managed featured video (2026-11-04)

The owner requested smoother sign-in/sign-up transitions, removal of form drop shadows and a supplied homepage Facebook video, with an editable CMS link. Account surfaces, idle inputs and submit actions now have no static shadow; focus rings remain. The banner moves as one snapshot without duplicate fading logos, while old/new form content fades in stages over a 760ms desktop panel exchange (260ms on mobile). Reduced-motion and unsupported-browser navigation are preserved.

Website settings -> Homepage owns featured_video_url and optional featured_video_title. The supplied reel is initialized in local canonical globals. Saving a replacement updates the homepage through the existing SiteContentReader/DTO boundary; clearing the link removes the section. The CMS uses its existing administrator-only settings workflow and audit event. FeaturedVideoData validates HTTPS Facebook reel/video/watch addresses and builds canonical source/fallback embed URLs. Credentials, custom ports, arbitrary hosts/HTML and invalid paths are rejected; malformed imported values produce no public video. No server-side URL fetching, video copying, uploads, migration, new role or npm dependency is added.

The responsive 16:9 video appears below the homepage quick links. Initial iframe testing loaded a muted player but did not start playback. The official Meta SDK v26.0 and supported player API now explicitly mute before requesting play when ready; native controls provide optional sound. SDK loading is shared across visits and player event subscriptions are cleaned up on replacement/removal. An iframe and direct Facebook link remain as fallbacks. Live anonymous Chromium verified that the supplied reel advances while muted using the SDK/API. Autoplay remains subject to browser/Facebook/mobile restrictions; physical-phone acceptance is separate. No app ID or credentials are required by this plugin setup.

Native Statamic remains the editorial owner. Academic records, authentication, approvals and server-enforced grade privacy are unchanged. Existing live globals must be edited through the deployed CMS, not replaced by local files. No deployment is included.

Validation: TypeScript/production Vite build, Prettier, Pint and diff checks passed. Eight focused PHP tests passed (372 assertions), covering admin save/replace/clear, canonical URLs, invalid input/import rejection, settings audit and non-admin denial including both treasurer roles. All 15 focused Chromium cases passed across desktop, 390px and 320px for auth motion/shadow/focus and the CMS-to-homepage video flow. Provider calls were stubbed only in deterministic CMS browser checks. Separate anonymous live checks verified the supplied reel with the real SDK/API and inside the actual homepage: playback advances while muted. Updated account screenshots and a real homepage-video screenshot were reviewed. Physical-phone and live-deployment acceptance remain separate. No deployment was performed.

## ADR 068 - Discoverable CCS video settings and live activation (2026-11-04)

The owner reported that the CCS video configuration and homepage video were missing. Inspection of the actual Hostinger CMS confirmed that the deployed player and both fields existed, but the video URL was null in the preserved live globals. The nullable public DTO correctly omitted the video. Earlier fresh-fixture tests did not cover activating an existing installation without video values; that scenario now has explicit regression coverage.

The existing featured_video_url/title handles move from Homepage into a dedicated native Website settings -> CCS video tab. The link label is CCS Facebook video link. Data ownership, field validation, save auditing and the clear-to-hide behavior remain unchanged; the reader does not silently restore a cleared URL. Desktop and narrow native settings navigation are verified, including the tab overflow menu.

Live repair targeted only cyan-lemur-579967.hostingersite.com and verified active release 20261104T125941Z-0d81f3a05b5d-12939. Private schema, baseline and globals backups preceded a guarded, deployment-locked schema update. The patch verified the prior hashes and rejected unrelated schema changes. The last-deployed schema baseline is retained so unchanged older code preserves this reviewed live schema edit; the matching repository schema can converge on the next normal deployment. The source URL was then saved through the existing authenticated native CMS UI. Every other CMS value compared identical before/after the save. Existing account credentials, roles, academic records, grade privacy and native Statamic ownership were preserved. No full application redeployment, database migration/reset or synthetic live account/content was performed.

Validation: seven focused PHP tests passed (362 assertions), including existing globals with absent video values. All three CMS video browser cases passed at desktop, 390px and 320px. Live desktop/mobile screenshots confirm the dedicated tab and saved URL. Anonymous live desktop and 390px Chromium verification confirms the supplied reel is visible and advances while muted; mobile fits without horizontal overflow. Physical-phone playback remains separate. The live public props now contain the configured video, replacing the previously observed null. Backups remain private on the server and locally; staging scripts are removed after verification.

An isolated Linux check using the actual schema-sync helper also confirms that unchanged older source preserves the reviewed live video tab and the matching repository schema converges normally on the next deployment. Application files remained unchanged during this fixture check.

## ADR 070 - CMS-managed public ITS officers (2026-11-05)

The owner requested an Information Technology Society officer directory on a dedicated /its-officers page, initially with ten sample entries and an administrator-controlled count. A dedicated native Statamic global, ITS officers, owns the public roster. Its reorderable rows contain photo, name, year, section and position only; section visibility, heading and an explicit sample-data notice are editable. There is no fixed ten-officer limit (up to 100 rows). Public cards show all officers in the saved order in a responsive five/three/two-column grid without carousel controls or pretend click actions.

The application-owned site DTO normalizes text and approved editorial images. Missing globals and disabled directories return 404; empty rosters show a public availability message; incomplete imported rows are skipped and invalid/missing photos use a neutral icon. Only the active CMS admin can edit the global, with pre-processing asset validation and audited saves. Student/super_admin/treasurer identities retain their existing boundaries. This is public editorial content, never academic student profiles or new accounts.

Ten visibly synthetic Sample Officer entries and neutral raster silhouette portraits are supplied. Website initialization copies missing sample assets and initializes a missing global for existing shared-content deployments; existing edits, cleared lists, photo replacements and hidden sections are preserved. Local unrelated CMS edits remain untouched. No production publication, Git push, credential change or database migration is part of this task.

Owner refinement: the directory has its own public page at /its-officers. The homepage grid is removed. An ITS officers link appears in desktop/mobile navigation while enabled, with active-page styling. CMS visibility controls both the page and its automatic link; existing navigation edits are preserved.

Navbar refinement: desktop navigation uses compact spacing, a 13px label size at smaller desktop widths and no-wrap labels so About CCS, News & updates and ITS officers stay on one line. Mobile navigation retains its existing readable layout. This is a presentation adjustment with no CMS or permission changes.

Owner-requested hero refinement: removed the department logo from the homepage hero. The supplied campus photo and existing header/footer identity remain in use. Presentation only; CMS ownership, roles and academic privacy are unchanged.


## ADR 071 - Restrained portal presentation, eager CCS video and footer installation (2026-11-05)

The owner requested faster video playback, a CCS-aligned heading, removal of the Facebook link, simpler student/super-admin/treasurer interfaces and footer PWA installation. The existing Facebook SDK player now starts eagerly, with homepage resource hints and stable initial sizing. CSS fits the existing iframe on resize instead of rebuilding the player and restarting playback. A ten-second SDK readiness timeout uses the existing eager iframe fallback. Muting precedes the SDK play call. Browser/provider restrictions and connection speed still govern actual autoplay; instant playback cannot be guaranteed for a third-party embed. The external Facebook action is removed. Generic or blank video headings resolve to College of Computer Studies; custom CMS captions remain authoritative.

Shared portal styling uses white navigation, compact headings, restrained yellow/green accents, quieter summaries, responsive records and existing keyboard-accessible drawers/dialogs. The redundant student profile banner is removed; profile navigation remains. The staff notification link moves into the authorized sidebar. No routes, role scopes, academic queries, grade privacy, settlement behavior or CMS editing ownership change.

Public, student and staff footers expose the existing browser-driven PWA install control. Public footer guidance explains browser-menu and iOS Home Screen installation. Existing manifest, service worker, push configuration and private-data cache exclusions remain unchanged. No dependency, migration, deployment or provider credential change is included. Statamic remains the editorial owner.

Validation: production TypeScript/Vite build, focused Prettier/Pint and diff checks passed. Focused PHP suites passed 88 tests with 1,774 assertions, including treasurer scope, own released grades, fine ownership and generic/custom video captions. The final Chromium run passed 40 checks across desktop, 390px and 320px; two native-CMS desktop-only checks were intentionally skipped on phones. Checks cover CMS video replace/clear, eager SDK fallback, muted play calls, responsive player sizing without replay, footer install offer/consumption, private-cache exclusions, staff provisioning, navigation focus and fine dialogs. Desktop/mobile portal and 320px fine-dialog screenshots were reviewed. Separate anonymous real-provider desktop verification on the local homepage observed muted, unpaused playback advance from 5.14s to 7.16s without a click. Physical-phone installation/playback and production deployment remain unverified; no deployment was performed.


## ADR 072 - Video thumbnails, replay and reviewed deployment baseline (2026-11-05)

The owner reported a deployment schema conflict and requested a video thumbnail and automatic replay. Read-only SSH inspection verified the live site blueprint retained the reviewed CCS video tab from ADR 068, while its baseline still referenced the earlier homepage-tab schema. The repository additionally changed the generic heading default under ADR 071, so both code and live hashes differed from that baseline. The conflict guard correctly stopped before activating a release.

After comparing the live blueprint to the repository (the only existing difference was the default heading), reconcile only that reviewed baseline entry to the current live hash. Keep private checksum-verified backups and deployment locking; preserve the live schema and all CMS values. The normal schema check must then accept the repository heading update and thumbnail field. Do not disable conflict detection or replace live globals.

Native Website settings -> CCS video now offers an optional Video thumbnail using the existing editorial asset container. Approved image validation runs before Statamic asset processing and on persistence; imported unsafe/missing images fall back to the supplied campus photo. The typed application DTO carries the image, and the player displays it until startedPlaying. Muted eager autoplay remains. On finishedPlaying the SDK player seeks to zero and plays again, preserving the visitor's sound choice. Player subscriptions are released on replacement/unmount. The plain iframe fallback remains usable when the SDK is unavailable, but cannot supply SDK-driven looping. Browser/Facebook playback restrictions and physical-phone acceptance remain separate.

Statamic retains editorial ownership. No dependency, relational migration, role, account credential or academic privacy change is required.

Validation: production TypeScript/Vite build, Pint, Prettier and diff checks passed. Sixteen focused PHP tests passed (444 assertions), including thumbnail save/replace/clear, rejected missing assets, imported unsafe paths, existing role denial and schema convergence/conflict preservation. All six Chromium cases passed across desktop, 390px and 320px, covering thumbnail visibility/removal, repeated seek-to-zero replay, subscription cleanup, CMS video replace/clear and the SDK-unavailable fallback. Real-provider local desktop and 390px checks confirmed muted playback, restart after seeking near the end and clean navigation. The 390px check observed a seek to 89.40s followed by active playback at 0.23s. Server baseline reconciliation retained both schema and CMS values, with private checksum-verified backups; the production schema helper accepted the staged new blueprint in read-only check mode. Temporary server staging files were removed. Application deployment and Git push await final owner confirmation; the live application release remains unchanged.


## ADR 073 - Retire grades presentation and improve searchable role workspaces (2026-11-05)

The owner requested removing the sound reminder below the CCS video, temporarily removing My grades throughout the website, and scanning all roles for search and balanced desktop layouts. The sound caption is removed; existing muted autoplay, replay and controls remain. Grades navigation, dashboard actions, rendering and controller delivery are removed. The former authenticated GET /student/grades returns 404 without querying grades; authentication and role guards still run. Existing academic records, ownership/release rules and audit history are preserved without migrations or deletion. No teacher login role or teacher/grade-update module exists in the current application; the public CMS faculty directory remains editorial content. Default privacy copy now refers to account information.

Student dashboard searches published announcements and events together, with matching lists linking to full searchable, paginated results. Announcements/events use the existing application-owned PageReader with student audience/publication filters. Own-fine search covers violation, reference and status within the authenticated student's current or selected historical semester; totals remain unfiltered. Staff directory/approval/fine searches remain, with native CMS and super-admin overview forms leading to the authorized student directory. Super-admin staff accounts and audits now have validated server-side search and preserve queries in pagination. Treasurer scope remains enforced by FineAccess, including homeroom year/section boundaries.

Events replaces the student grades shortcut. Shared desktop spacing is compact, paired update panels align at the top, and short profile/settings pages use centered bounded content. Staff provisioning uses balanced desktop columns, and narrow layouts stack. Native Statamic remains the single admin's editorial workspace; all academic and fines records remain relational and Statamic-ready. No dependencies, role changes, deployment, credentials or production data changes are included.

Validation: production TypeScript/Vite build, Prettier, Pint and diff checks passed. The full PHP run passed 159 tests (2,782 assertions across the run), with one local OpenSSL key-generation failure in the existing push transport test. A focused rerun using the installed Git OpenSSL configuration passed all 13 tests (171 assertions), including that transport test and the added staff/audit search test. No PHP/application configuration was changed. Initial Chromium verification passed 54 checks; six obsolete animation/loading assertions were updated to the active Profile page and the current non-busy auth behavior. The final production-bundle run passed all 27 selected checks across desktop, 390px and 320px, covering every role workspace, record search, grade-route retirement, CMS publication to student search/detail, balanced compact pages and corrected motion/loading checks. Existing muted video replay/fallback and keyboard drawers passed in the initial run. Desktop/mobile screenshots were reviewed. No production deployment or physical-device acceptance is claimed.
## ADR 061 - Native Laragon startup with compatible PHP (2026-11-03)

Owner reported a local Composer platform failure because the terminal selected PHP 8.3.28 while the installed locked dependencies require PHP 8.4.1+. A Windows-only npm dev:local command discovers compatible Laragon PHP (or CCS_PHP_BINARY), checks database readiness and starts Laravel/Vite together with the selected PHP directory inherited by child processes. It does not install packages, migrate or seed records, rewrite environment credentials or change production configuration. The existing empty public/storage directory was preserved under storage/framework and replaced locally with a junction to storage/app/public, restoring existing campus and logo uploads. Native Statamic editorial ownership, student changes, role authorization and grade privacy remain unchanged. Docker startup remains separate.

Validation: npm run dev:local selected installed PHP 8.5.12 despite default PHP 8.3, passed ccs:check and started both servers. Edge browser checks passed homepage/login/registration, guest student redirect, zero HTTP/runtime errors and successful decoding of all existing homepage images. The pre-existing site.yaml edit retained its exact Git blob hash. No database migrations, production changes or role/privacy/CMS changes were required.


ADR 061 local OTP configuration follow-up: native .env still selected log mail while the existing private Docker environment contained Brevo SMTP settings. Mail-only settings were applied to native .env after a private pre-change backup; database configuration and the application key were preserved. Registration delivery enforcement remains enabled. External SMTP authentication was blocked by automatic approval review pending explicit authorization to transmit the configured credentials to Brevo; no email was sent and inbox delivery remains unverified. No OTP bypass, approval change, academic change or CMS change was introduced.

## ADR 069 - Formal student portal and visible logout (2026-11-05)

The owner requested a modern, formal school interface with easy-to-find logout. Student-only styling uses neutral white/slate surfaces, restrained CCS yellow/orange accents, consistent bordered cards and clearer service headings. The welcome panel uses the existing institution identity and current student name; grades and fines retain their construction status. Profile and update surfaces share the same restrained treatment. A labeled Log out button remains visible in the sticky header on desktop and mobile, with a second action in the sidebar/drawer, using the existing POST logout route. Mobile keeps the existing accessible drawer and stacked service cards.

Presentation only: no new dependencies, account changes, academic records, authorization rules, database migrations or CMS ownership changes. Native Statamic, the content DTO boundary and server-enforced grade privacy remain intact. No deployment or push is included.

Validation: TypeScript and production Vite build passed. All three isolated Edge browser cases passed at 1440px, 390px and 320px, covering visible 44px header logout, overflow, drawer focus/keyboard behavior, profile navigation, logout and unauthenticated dashboard redirect. Desktop/mobile screenshots were reviewed. The default Playwright Chromium binary was unavailable; tests used installed Edge with an ignored temporary configuration. Existing local database/accounts were not used by browser fixtures.

ADR 069 theme refinement (2026-11-05): the owner supplied a warm yellow button reference. Student navigation selection, visible logout, profile actions and service-card actions now share a warm #f8c83c fill, dark readable labels and restrained rounded corners. Pale yellow welcome and announcements surfaces complement white cards; neutral content surfaces preserve a formal academic presentation. The student name remains visible in the mobile welcome account block. Hover, focus, touch sizes, construction labels and the existing POST logout behavior are preserved. This supersedes the earlier neutral-only welcome treatment; backend, records and native Statamic ownership remain unchanged.

Theme validation: all three isolated Edge workspace checks passed at desktop, 390px and 320px, including logout, keyboard/drawer navigation, profile access and no horizontal overflow. Desktop/mobile screenshots were visually reviewed; CSS formatting and diff checks passed. This follow-up changes the student stylesheet and decision log only.

## Student-only neutral presentation and navigation photo (2026-11-06)

The owner requested neutral, formal student pages and the saved profile photo in the left navigation. Consolidated the accumulated student stylesheet into one scoped presentation: white cards, slate text, gray borders, restrained active navigation and outline logout controls. Removed the redundant colored overview account panel and its broken inline profile action. Student construction pages and profile badges use neutral surfaces. My profile navigation displays the authenticated user's saved avatar when present, with its existing icon retained for accounts without a photo; sidebar identity images have explicit sizing in both desktop and the mobile drawer.

Only student presentation components, their scoped stylesheet and focused browser coverage change. Public pages, staff, native Statamic, records, avatar upload authorization, role scopes and server-enforced grade privacy remain unchanged. Existing unrelated local changes are retained. Production TypeScript/Vite build and diff checks passed. Six isolated Edge browser cases passed at 1440px, 390px and 320px, covering navigation/logout and real upload/save/reload, decoded matching menu/sidebar photos, all seven student page widths and neutral dashboard cards. Desktop/mobile screenshots were reviewed. No deployment or push is included.

Student palette refinement (2026-11-06): the owner clarified that the student portal should retain a subtle blend of the homepage theme. Student-only surfaces now use warm ivory (#fffdf8), a soft cream canvas (#faf8f1), warm gray borders and a pale yellow active navigation accent. Small content links retain muted green. Layout, saved navigation photos, white-space, authorization and native Statamic ownership remain unchanged. This supersedes the cool white/slate-only palette above. Only the scoped student stylesheet, its existing surface-color check and this decision note change.

## Student navigation and copy deduplication (2026-11-06)

The owner requested one clear location per repeated student action and less interface copy. College website now appears only in the sidebar/mobile drawer, My profile only in its navigation row (with the saved photo), and Log out only in the persistent header. Removed the duplicate header profile and sidebar identity/logout block, and the repeated main shortcuts. Notifications uses a labeled 44px bell icon. Removed repeated overview category/status labels and section subtitles, the profile role badge, optimization statistics/help text and duplicate avatar camera/click controls. Photo selection uses one Upload/Change photo button; drag/drop, preview, save, cancel and remove remain available. The subtle warm student theme is preserved.

Changes are confined to PortalLayout, StudentOverview, ProfileAvatarEditor, the student stylesheet and student browser coverage. Academic permissions, upload validation, native Statamic ownership and public/staff pages are unchanged. TypeScript/production build, formatting and diff checks passed. Browser QA covers one visible logout, one website/profile menu action, notification accessibility, absent optimization copy, real photo upload/reload and all student page widths; screenshots are reviewed at desktop/mobile. No push or deployment is included.

Student mobile overview refinement (2026-11-06): owner requested less scrolling and a drawer close button separated from school identity. At 700px and below, grades/fines share a compact two-column row and announcements occupies a short linked summary row. Construction labels remain explicit, and the announcement count still uses authorized published content. The entire card remains a named keyboard-accessible link; redundant mobile action text is replaced visually by its arrow. Drawer close retains a 44px target in a dedicated top area, with space before branding and device safe-area padding. Desktop layout, student photo, warm palette and all privacy/CMS boundaries remain unchanged. Changes touch only the student stylesheet, StudentOverview, focused browser QA and this note.

Validation: TypeScript/production build, formatting and diff checks passed. Desktop presentation/navigation and both mobile navigation cases passed. The new mobile close/brand clearance check initially caught a competing shared padding selector; the student-specific selector was corrected. Both 390px and 320px presentation reruns passed, including a minimum 12px close-to-brand gap, close-button dismissal, two-column card placement, service-grid height below 260px, avatar persistence and no overflow across all seven student pages. Final mobile overview screenshots were reviewed. No shared UI component, staff/public screen or deployment changed.

Student color refinement (2026-11-06): owner requested a more inviting yellow theme without excessive color. The student top bar now blends warm yellow into light cream with a defined gold divider. Active navigation uses a clearer pale gold, service cards have a restrained gold top edge and small warm icon backgrounds, and their links use dark amber. Content surfaces remain ivory, with dark readable text. This changes only the student stylesheet and decision log; the compact mobile grid, drawer clearance, photo, unique actions, public/staff pages and native Statamic/privacy boundaries are preserved. No build dependency, backend or deployment changes are required.

Color validation: formatting/diff checks passed. All three isolated Edge student presentation cases passed at desktop, 390px and 320px, retaining compact grid geometry, drawer close clearance, saved photo persistence, unique actions and no horizontal overflow across seven student pages. Desktop/mobile screenshots were visually reviewed. External CSS-only refinement did not require rebuilding application JavaScript.

Student card refinement (2026-11-06): owner requested a yellow blend on overview service cards, yellow icons and removal of the yellow border line. Service cards now blend pale yellow into warm ivory, with a uniform neutral border and no gold top stripe. Icons use yellow-gold strokes on a light warm backing. Hover retains the blend and uses a neutral border. Only student CSS, the existing surface assertion and this note change; compact mobile geometry, drawer clearance, academic privacy and Statamic ownership remain unchanged.

Card validation: formatting/diff checks and all three isolated Edge student presentation cases passed at desktop, 390px and 320px. Desktop/mobile screenshots confirm the yellow blend and icons without a yellow border stripe; mobile grid, drawer clearance and existing photo/navigation checks remain passing. No JavaScript build or backend change was needed.

Student desktop overview density (2026-11-06): owner reported oversized desktop cards and empty panels. Above 700px, service links now use compact horizontal summaries with icon, title/status and arrow, rather than tall stacks and repeated action text. Empty announcement/event panels have reduced padding, left-aligned concise typography and stable header links; populated content retains its natural height. Mobile service grid, yellow blends/icons and drawer spacing remain. Only student CSS, existing presentation QA and this note change. No shared component, public/staff page, authentication, records, grade privacy or native Statamic ownership change.

Density validation: formatting/diff checks and all three isolated Edge cases passed at desktop, 390px and 320px. Desktop service cards stay under 150px high and empty update panels under 200px; compact mobile geometry, drawer close clearance, photo persistence and seven-page overflow checks remain passing. Desktop/mobile screenshots were reviewed. This external CSS change requires no JavaScript rebuild.

Student reference-profile styling (2026-11-06): owner supplied a student portal reference and requested blended yellow active navigation. Selected student links now fade yellow into cream with no solid yellow fill or inset stripe. The existing profile identity becomes one campus-photo banner with a light warm yellow wash; saved photo, name, email and existing photo controls are aligned horizontally on wider screens and stacked on phones. Institutional details remain beneath the banner in the same profile panel. The approved original campus image is reused without copying reference assets or personal information. No duplicate header identity or new navigation destinations are introduced. Only student CSS and this decision note change; upload behavior, roles, records, academic privacy and native Statamic ownership remain unchanged.

Reference-profile validation: formatting/diff checks and three isolated Edge cases passed at desktop, 390px and 320px. Desktop/mobile profile screenshots confirm the campus banner, readable identity, working saved-photo upload/reload and responsive alignment; compact overview, unique actions, drawer clearance and all seven student-page overflow checks remain passing. External CSS only; no build or deployment required.

Student reference-profile composition (2026-11-06): owner supplied desktop/mobile reference screenshots and requested their layout with original project content and yellow theme. Profile now uses a wide campus banner, bottom-aligned identity and an avatar overlapping its lower edge, with the existing Upload/Change/Save/Cancel/Remove controls in a separate right-aligned toolbar. Original student number/program/year/section appear as icon-led value/label rows in a separate information panel, in two desktop columns and one mobile column. The repeated profile heading/intro is removed visually while preserving an accessible page heading. No unsupported tabs, enrollment/medical/family data, fake update-profile action or copied reference identity is added. Existing campus asset, warm yellow overlays, blended active navigation and original roles/routes remain. Changes are student-only presentation in Portal, ProfileAvatarEditor, scoped CSS, focused browser QA and this note. Backend upload authorization, records, academic privacy and Statamic ownership are unchanged.

Composition validation: TypeScript/production build, Prettier and diff checks passed. All six isolated Edge presentation/navigation checks passed at desktop, 390px and 320px, including real avatar upload/save/reload, avatar/banner overlap, four original information rows, unique actions, drawer keyboard/close behavior, logout and seven-page overflow checks. Desktop/mobile profile screenshots were visually reviewed. No deployment, account/data changes or additional modules are included.

Overview banner placement correction (2026-11-06): owner clarified that the reference-style campus/photo banner belongs on Overview, not My profile. Overview now has the single decorative campus banner with saved avatar, full student name and email, replacing the previous welcome heading/description. It adds no profile shortcut or photo-edit control. My profile returns to a plain identity/editor surface with its existing photo controls and original information rows; no campus image or overlap is repeated there. Existing yellow/cream gradients, compact service/update cards and single sidebar profile destination remain consistent. Only StudentOverview, scoped CSS, the existing placement assertions and this note change. No backend, records, roles, Statamic ownership or grade-privacy changes.

Placement validation: production TypeScript/Vite build, formatting and diff checks passed. All three isolated Edge presentation cases passed at desktop, 390px and 320px, asserting one Overview banner with the actual saved-avatar URL and overlap, no former welcome block, no banner/image on My profile, preserved four information rows, compact card geometry and no overflow across seven student pages. Desktop and mobile screenshots of both pages were reviewed. No push or deployment included.

Overview identity details and shorter banner (2026-11-06): owner requested the reference order of email, program, year level and student number beside the avatar and a smaller photo background. Dashboard now supplies only the authenticated user's existing profile fields using the same own-user relational query as My profile. Overview displays assigned program, ordinal year label and student number beneath email, without inventing missing values or copying example screenshot data. Desktop banner minimum height reduces from 280px to 228px and mobile from 244px to 208px, while allowing content to grow safely for long names/values. Campus imagery, yellow blend and all role/grade/CMS boundaries remain. Changes include the student controller/props/view, scoped CSS, focused ownership/browser QA and this note; no migration or record changes are needed.

Banner-details validation: TypeScript/production build, Pint, Prettier and diff checks passed. The isolated PHP ownership regression passed (1 test, 18 assertions), including an ignored foreign student_id parameter. Three isolated Edge presentation checks passed at desktop, 390px and 320px with program/year/number in the banner, reduced height, saved avatar and no overflow; desktop/mobile screenshots were reviewed. No live records, credentials or deployment changed.

## Student self-service name editing from Overview (2026-11-06)

Owner requested an Update profile button below the Overview banner, aligned right as in the reference, opening a real editor in My profile. This is a deliberate exception to the previous removal of all Overview profile shortcuts; no additional header profile action is introduced. The button scrolls to the existing-page editor. First name, optional middle name and last name are editable, matching original registration fields, while photo editing retains its existing controls. Email remains verified/read-only; student number, program, year and section remain academic assignments and cannot be changed through this endpoint. Existing admin-correction guidance remains visible.

The student-only PUT endpoint validates and trims names, rejects protected fields, derives identity solely from the authenticated student, and rechecks active/approved eligibility under a user-row lock. An atomic audit records the update without name/email payloads; unchanged submissions do not create duplicate audits. Shared auth props and Overview show the new name after save. User/account identity keys, role, verification/approval and academic rows remain unchanged. The form has labeled responsive 44px controls, inline validation, pending/save/cancel states and the existing warm theme. No schema migration, new role, email delivery or CMS content write is introduced. Academic privacy and native Statamic/editorial separation remain intact.

Affected source: student route/controller, UpdateStudentProfileRequest, UpdateStudentProfile service, StudentProfileForm/Portal/Overview and scoped student CSS. Tests cover ownership, invalid input, protected fields, staff/guest/ineligible denial, transaction audit and duplicate-submit behavior, plus the Overview-to-editor save/reload flow on desktop/mobile. No deployment or push is included.

Self-service validation: production TypeScript/Vite build, Pint, Prettier and diff checks passed. Four isolated PHP tests passed (32 assertions) for own-name persistence, protected-field rejection, validation, guest/admin/super_admin/treasurer/inactive denial and no duplicate audits. Existing three desktop/mobile presentation cases passed. The three Overview-to-editor save/reload cases passed after correcting shared-fixture test names to be distinct per viewport; unchanged forms correctly disable Save. A final 320px rerun refreshed the editor screenshot from the top of the page. Desktop/mobile screenshots were reviewed, including right-aligned 44px Overview action, usable form controls, name persistence and no overflow. No live user data, passwords, email verification, database migrations, push or deployment changed.

## Student avatar account menu (2026-11-06)

Owner requested replacing the top-bar logout with the student's saved profile picture that opens My profile and Log out. A 44px avatar trigger now uses the current authenticated image or initials. The existing Radix dependency provides the portaled account menu, keyboard navigation, Escape/outside dismissal and focus restoration; controlled menu state closes on navigation. My profile remains a normal Inertia GET and logout retains the existing POST endpoint. Removed the duplicate sidebar My profile destination and moved its account grouping to Account settings. The requested Overview Update profile shortcut remains. Menu surfaces, hover/focus states and colors match the warm yellow/cream student theme.

Only PortalLayout, student CSS, focused navigation/presentation browser tests and this note change. No dependencies, backend authorization, accounts, academic data or public/staff/CMS screens change. Existing grade privacy, native Statamic ownership and photo upload behavior are preserved. No push or deployment is included.

Avatar-menu validation: TypeScript/production build, formatting and diff checks passed. Desktop/390px/320px workspace cases passed profile navigation from the account menu, keyboard activation, drawer behavior, logout and guest redirects. All three final presentation reruns passed after changing the saved-image assertion to wait for actual image decoding; they verify the current uploaded photo, menu entries, 44px trigger, Escape/focus restoration, outside dismissal, bounded menu placement, absent sidebar profile duplication, original Overview/profile styling and no overflow across seven student pages. Desktop/mobile menu screenshots were reviewed. No backend or production changes were made.


## Student assignment self-service (2026-11-06)

Owner explicitly approved editing the student's own year level and section in the profile editor reached through Overview. This supersedes the earlier read-only year/section restriction. Existing name editing remains; student ID, MinSU email, program, account role and ownership keys remain protected server-side. Year level is limited to 1-4; section is required, trimmed and limited to 30 letters/numbers/spaces/dots/underscores/hyphens. Profile and Overview reflect the saved values.

The authenticated owner is resolved server-side and rechecked under a user row lock. Assignment persistence locks the student row, uses the same ledger cache lock as fine writes, and records previous/new assignment in an atomic audit. Unchanged saves produce no duplicate audit. Homeroom treasurer scope follows the current saved assignment; existing fine records, balances and other student records remain unchanged. No schema migration, new dependency, public/staff UI or CMS write is introduced. Academic records stay relational, grades stay private and native Statamic/editorial separation is preserved.

Validation: production TypeScript/Vite build, Pint, Prettier and diff checks passed. Twelve isolated profile/treasurer feature tests passed with 113 assertions, covering assignment persistence, unchanged protected identity, ownership, audit, invalid-input rollback, duplicate submissions and old/new homeroom scope. Three isolated Edge Overview-to-profile save/reload cases passed at desktop, 390px and 320px with name/year/section persistence and the updated Overview year. Mobile editor screenshot reviewed. No live data, push or deployment changed.


## Student editor saved-value defaults (2026-11-06)

Owner requested existing names/year/section already filled when opening Update profile. The form already initializes saved structured fields and assignment. Older accounts with no structured name fields now receive an editable display-name fallback from the profile controller: final word in last name, preceding words in first name (single-word names stay in first name). This is only a presentation fallback, not a claim about family-name boundaries; existing structured names including compound surnames are preserved exactly. Opening the editor does not write or migrate records. Missing source data remains empty rather than fabricated.

Changed PortalController, focused StudentProfileTest and this log. Seven isolated feature tests pass (86 assertions), including structured and legacy defaults, year/section prefilling and no writes on GET; Pint and diff checks pass. Student ID/email protection, grade privacy and native Statamic separation remain unchanged. No frontend rebuild is required for this server-prop correction.


## Overview identity alignment (2026-11-06)

Owner requested lowering Overview name/details toward the overlapping profile photo. Scoped student CSS moves the identity block down 16px on desktop and 18px on mobile without changing banner height, photo placement or the Update profile action. CSS formatting and diff checks pass; isolated desktop/390px/320px presentation checks verify responsive layout, current avatar and no horizontal overflow. Mobile screenshot reviewed. Only student-workspace.css and this note change; academic privacy and native Statamic separation remain unchanged.


## Feature branch merge readiness (2026-11-06)

Owner requested committing reviewed portal work to feature/ui-improvements in itsmeharuki/minsuccs. Fetched upstream: main remains bb7162a and is already an ancestor of the integrated branch; the existing remote feature head is also an ancestor, allowing a normal fast-forward push. This retains earlier approved student/registration work and upstream integrations. Local Laragon startup/docs changes and incidental package-lock metadata are excluded from this commit and preserved locally.

Reviewed the student-only UI, authenticated profile ownership, immutable student ID/email/program, assignment audit and fine-scope consistency. Updated the earlier return-navigation regression to click the current upstream auth-back link, removing obsolete label/placeholder expectations without changing public auth UI. No migration, secret, database, dependency or production deployment change is included. Native Statamic/editorial separation and server-enforced grade privacy remain intact.

Validation: production TypeScript/Vite build, scoped Pint/Prettier and staged diff checks pass. The full isolated backend suite ran 169 tests: 168 passed, and the sole local OpenSSL key-generation error passed separately (6 assertions) after setting OPENSSL_CONF to the installed Laragon configuration; no application workaround or test skip was added. Browser regression run passed 37 cases with two intentional narrow-screen CMS skips; the three obsolete return-navigation cases passed on desktop/390px/320px after the test correction, for 40 passing applicable cases overall. Validation is against the fetched main head; later upstream changes require another sync/check before merge. Main is not pushed or deployed.


## Public hero ITS logo (2026-11-07)

Owner supplied and approved the ITS logo for a large circular display behind the two homepage models. Home.tsx layers the original public/images/its-logo.png inside the existing portrait container; app.css adds a responsive white circular backing with green and gold rings and a soft shadow. The supplied campus photo, model image and CMS-authored hero content are preserved. This is a presentation-only asset change; academic authorization, grade privacy and the native Statamic content boundary remain unchanged.

## Public hero ITS watermark refinement (2026-11-07)

Owner requested removing the logo's white backdrop and softening its lettering. Removed the white circular backing, rings and shadow; CSS multiply blending visually removes image whites against the existing campus backdrop, with 38% opacity for a subtle watermark. The original supplied bitmap remains intact. Models stay above the logo. This CSS-only refinement preserves responsive sizing, academic privacy and native Statamic separation.

## Public hero ITS logo visibility (2026-11-07)

Owner clarified that the logo should be larger and clearly visible. Increased the logo container from 83% to the full portrait width, removed its inner inset and increased opacity from 38% to 90%. Multiply blending retains the backdrop-free appearance and the models remain in front. Only app.css and this log change; academic privacy and native Statamic separation remain intact.

## Public hero logo removal (2026-11-07)

Owner requested restoring the homepage hero without the ITS logo. Removed the logo markup, its CSS and the copied asset, restoring Home.tsx and app.css to their prior presentation. The two models and campus photo remain as before. This supersedes the three ITS hero display decisions above; native Statamic separation and academic privacy remain intact.

## Student Overview bold identity details (2026-11-07)

Owner requested bold name, email, year level and student ID in the student Overview identity block. Scoped student-workspace.css sets the heading and detail paragraphs to font-weight 700, preserving dynamic account data and responsive layout. No records or backend behavior change; grade privacy and native Statamic separation remain intact. CSS formatting and diff checks validate this presentation-only adjustment; no frontend rebuild is needed for the versioned public stylesheet.

## Student navigation yellow active state (2026-11-07)

Owner requested blended yellow active navigation. The student sidebar active link now uses a warmer yellow gradient with a dark gold icon and readable dark text. The shared student navigation covers desktop and the mobile menu. Only student-workspace.css and this log change; authorization, grade privacy and native Statamic separation remain intact. CSS formatting and diff checks passed; the versioned public stylesheet needs no frontend rebuild.

## Public navigation yellow active state clarification (2026-11-07)

Owner clarified the yellow active-menu request applies to the public website. Restored the preceding student-navigation palette and applied the blended yellow active background with dark text to public desktop and mobile navigation. Desktop active links use the filled highlight in place of the prior underline. Changes are in PublicLayout.tsx, app.css, student-workspace.css and this log. Academic authorization, grade privacy and native Statamic separation remain intact.

## ITS officers hierarchy presentation (2026-11-07)

Owner requested a tree-style officers page with President at the top and improved cards/fonts. ItsOfficers groups CMS-provided positions into President, Vice President, other officers, assistants and representatives, preserving CMS order within each visual tier. Unrecognized titles remain in the general officers tier; no reporting relationships or personal details are added to storage. The responsive chart uses connecting lines, larger leadership cards, portrait frames, Manrope headings and green/gold badges. Existing sample disclosure, empty state and CMS editing are preserved. Academic data and grade privacy remain separate from native Statamic editorial ownership.

Validation: TypeScript/Vite production build and diff checks; isolated Edge hierarchy/overflow browser cases passed at desktop, 390px and 320px. The default Playwright Chromium executable is absent, so installed Edge was used. No live records, migrations or deployment changed.

## Public navigation desktop simplification (2026-11-07)

Owner clarified that the blended yellow active menu is mobile-only. Desktop/laptop public navigation now uses green text and a thin gold underline, without a filled background. The mobile active gradient remains. Only app.css and this log change; CMS readiness, academic separation and authorization are preserved.

## Student construction page yellow theme (2026-11-07)

Owner requested a blended yellow theme/button for the existing under-construction screen. Scoped student-workspace.css styles the grades/fines placeholder card, wrench icon and Back to overview link with warm yellow gradients and readable dark text, including hover and keyboard focus states. The page's existing navigation and maintenance behavior remain. Only the versioned public CSS and this log change; no frontend rebuild is required. Academic privacy and native Statamic separation remain intact.

## My profile program display removal (2026-11-07)

Owner requested omitting Program from Student information on My profile. Portal.tsx removes that display row and its unused icon, and adjusts the correction note to student ID/email. Program remains protected relational account data; no saved values, authorization or registration behavior change. Native Statamic separation and grade privacy are preserved.

## Student logout and settings confirmations (2026-11-07)

Owner requested confirmation messages for logout and settings changes. The student account menu now opens an accessible yellow-themed confirmation dialog before POST logout. Account settings requests confirmation before password submission; Cancel preserves input and sends no update. Requests retain existing server validation and success flash feedback, with in-flight controls disabled. Shared PasswordForm opts into confirmation only for the student page, preserving other workspaces. Added StudentConfirmation, updated PortalLayout/shared/Portal and added focused browser coverage. Authentication, protected identity, grade privacy and native Statamic separation remain unchanged.

Validation: production TypeScript/Vite build, Prettier and diff checks passed. Three isolated Edge cases passed at desktop, 390px and 320px, covering password cancel without a request, preserved input, confirmed server validation, logout cancel without a request and confirmed logout. No live account data was changed.

## ITS branded loading screen (2026-11-07)

Owner requested replacing the blank/white loading screen with a creative centered loader using the supplied ITS logo. The shared Blade loading partial now renders a static ITS emblem, rotating green/gold ring, loading label and animated accent track over a soft yellow background before React boot. page-experience.js reuses that markup during real pending navigation instead of capturing component geometry. Existing navigation delay, prefetch exclusion, readiness handling and scroll motion remain; no artificial minimum delay is added. Reduced-motion disables both animations and noscript hides the overlay. The original supplied logo is copied to public/assets/images/its-logo.png without redrawing it. Shared Laravel-rendered pages receive the same presentation; native Statamic control panel is unchanged.

Changed page-skeleton.blade.php, page-experience.css/js, logo asset, page-experience browser coverage and this log. JS syntax, Prettier and diff checks passed. Twelve isolated Edge navigation/prefetch/auth-loading/reduced-motion cases passed across desktop, 390px and 320px. The initial-boot test was corrected to delay only the app entry module, then passed all three sizes; screenshots reviewed. No frontend rebuild is required for these versioned public assets and Blade markup. CMS separation, role authorization and grade privacy are preserved; no live data or deployment changed.

## Compact smooth ITS loader (2026-11-07)

Owner requested a more moderate loader size and smoother animation. page-experience.css reduces the emblem to 96-112px, compacts typography/spacing, slows the constant-speed orbit to 2.8s and uses a continuous alternating 2.4s loading track with a short entrance fade. Reduced-motion disables all three animations. Edge presentation checks at 1440px, 390px and 320px verified emblem sizing, no horizontal overflow and reduced-motion behavior; formatting and diff checks passed. Only CSS and this log change; versioned assets need no rebuild. Native Statamic separation and grade privacy are preserved.

## UI refinement commit review (2026-11-07)

Owner requested committing the completed UI changes on feature/ui-improvements. The commit includes officers hierarchy/cards, responsive public active navigation, bold student identity, profile Program display removal, yellow maintenance screens, logout/password confirmations, compact branded loading feedback and related browser coverage. Updated the existing workspace regression to expect the omitted Program field and confirm logout. Pre-existing Laragon startup/docs changes and incidental package-lock metadata remain outside this commit.

Final production TypeScript/Vite build and staged diff checks passed. Earlier scoped Edge checks cover officers, confirmations and loading at desktop/390px/320px. An additional workspace regression rerun stalled before test output and was stopped; no passing result is claimed for that rerun. No backend/schema/credential change, push or deployment is included. Native Statamic/editorial separation, server authorization and grade privacy remain preserved.

## Student profile save confirmation and yellow password button (2026-11-07)

Owner requested a blended yellow Update password button and confirmation when saving edited student information, retaining confirmation in Account settings. StudentProfileForm now opens the existing accessible StudentConfirmation before PUT profile; Cancel preserves edits and sends no request, Confirm save retains server validation, ownership checks, audit behavior and saved feedback. Unchanged/in-flight forms cannot submit. The student-only password button uses yellow gradient styling with hover/focus states; other workspaces retain their styling. Account settings keeps its existing confirmation before password updates.

Changed StudentProfileForm.tsx, shared.tsx, student-workspace.css, student-presentation browser coverage and this log. Production TypeScript/Vite build, Prettier and diff checks passed. Isolated Edge checks cover profile cancellation/no request, confirmation, single write, success/reload persistence, password confirmation/server validation and logout. No backend, schema, protected identity, grade privacy or Statamic boundary changes. Existing local setup and CMS content edits remain outside this commit.

## Larger Overview profile photo (2026-11-07)

Owner requested a moderately larger Overview profile picture and improved layout. Scoped student-workspace.css increases the avatar from 144px to 168px on desktop and 88px to 104px on mobile, with a 96px size below 360px. Matching grid columns/gaps maintain separation from identity details; a subtle gold outline and soft shadow frame the existing circular photo. Saved avatars, identity content and existing overlapping-banner placement remain. Isolated Edge presentation checks at 1440px/390px/320px verify sizes, no image/text overlap and no horizontal overflow; mobile screenshot reviewed, formatting/diff checks passed. Only CSS and this log change, with no rebuild needed. Native Statamic separation and grade privacy are preserved.


## UI improvements merge integration (2026-11-07)

Merged feature/ui-improvements into main while preserving ADR 073 grade-route retirement, searchable student/staff workspaces and the working own-fines screen. Retained the responsive student identity/profile editor, account confirmations, public navigation, ITS directory and branded loader. Dashboard profile data is derived only from the authenticated student. Browser expectations follow the account menu and three displayed institutional fields. Native Statamic editorial ownership, relational academic data, role authorization and grade privacy remain unchanged.

Merge validation: production TypeScript/Vite build, scoped Pint and staged conflict/whitespace checks passed. Isolated Edge profile save/reload passed at desktop and 320px. The password/logout confirmation regression failed at both widths because the expected current-password field error was absent after submission; a clean browser-suite result is not claimed. The full PHP run was stopped; the focused profile/foundation/registration run passed 71 tests with 1,242 assertions using isolated in-memory SQLite.


## Profile test isolation for deployment (2026-11-07)

Production deployment stopped in CI before upload because StudentProfileTest rendered Inertia views before frontend assets were built. Its setup now disables Vite using the same Laravel test helper as existing HTTP feature suites. This preserves all profile/privacy/authorization assertions and permits a clean checkout to run tests before the independent production frontend build. No application runtime, database, credentials or Statamic ownership changes.

CI follow-up: all 172 SQLite tests passed. MySQL JSON storage canonicalizes object keys, so the assignment audit assertion now compares the same expected object independently of key order. All previous/updated year/section values remain asserted; no runtime audit data or schema changes.

## Owner-supplied ITS portraits (2026-11-12)

The owner supplied 22 officer/adviser posters in docs/itsofficers and requested removal of poster text while preserving each person, background and effects. Original JPEGs remain untouched. Separate cleaned portraits are prepared through imagegen, then encoded as square WebP media under resources/officers/supplied. The supplied roster manifest records the source image, transcribed name/position and only explicitly printed class assignments. Missing year/section is left blank and editable rather than guessed; CMS validation accepts unknown class details. Private student accounts/records are never used to populate this public directory.

The existing native CMS global remains the public source of truth. The trusted ccs:import-its-officers command preflights all cleaned media and requires --replace before replacing an existing roster, backing up previous global values in private storage. Ordinary website initialization installs missing cleaned media but does not overwrite an existing roster or administrator image replacements. The public hierarchy keeps the adviser after representatives, and square images use contain sizing to preserve the complete artwork. No live deployment, account change, Git push or automatic production roster replacement is included.

Validation: production TypeScript/Vite build and scoped Pint passed. The isolated ItsOfficersTest, CmsWorkspaceTest and WebsiteContentTest suites passed 19 tests with 812 assertions. The supplied-roster CMS save/public-page browser check passed at 1440px, 390px and 320px, with all 22 images loaded and no horizontal overflow. The supplied roster was imported into local CMS content after a private backup; no live site or remote branch was changed.

## Compact ITS roster (2026-11-12)

The owner requested smaller cards so the supplied officers fit on screen together. The public page now uses one compact responsive grid with President, Vice president, general officers, assistants, representatives and adviser in that order, preserving the CMS row order within each group. Small square portraits keep the complete cleaned artwork; names, positions and optional class details wrap naturally. Five columns at laptop widths and six on wider desktops replace the tall connected tree. Mobile uses two readable columns and normal page scrolling. Additional CMS rows extend the grid naturally. Native Statamic globals remain the editable source of truth; no academic records, role boundaries, content values or images are changed by this layout refinement.

Validation: the production TypeScript/Vite build passed. Nine isolated browser cases passed across desktop, 390px and 320px, covering leadership order, public navigation, native CMS editing, all 22 loaded portraits and horizontal overflow. Explicit viewport checks confirmed every complete card fits below the header at 1280x720, 1366x768 and 1440x1000; desktop and phone screenshots were reviewed. CMS ownership and dynamic roster editing remain intact.

## Restore compact ITS hierarchy (2026-11-12)

The owner clarified that the original tree format must remain. Restored centered President, Vice president, officers, assistants, representatives and adviser tiers with connecting lines, portraits above text and green/gold position badges. Smaller portraits, heading, padding and tier gaps retain a compact presentation. Wide screens accommodate ten cards across within a tier; narrower screens wrap naturally. The flat-grid presentation described immediately above is superseded. Public content, cleaned images, CMS editing and authorization remain unchanged.

Validation: production TypeScript/Vite build and formatting/diff checks passed. Hierarchy, public navigation and native CMS editing checks passed at desktop, 390px and 320px. The final supplied-roster desktop rerun passed after removing excess inline badge line spacing, confirming all 22 complete cards fit at 1280x720, 1366x768 and 1440x1000. Mobile supplied-roster checks passed with natural scrolling and no horizontal overflow; restored-tree screenshots were reviewed.

## Larger laptop ITS cards (2026-11-12)

The owner requested much larger cards on laptops while retaining mobile sizing. Only breakpoints at 1024px and wider change: regular portraits are 112px, President 144px and Vice president 128px, with 16px names and 12px role/class text. Tiers use five, six or eight cards across as width grows. The connected tree and full portraits remain; the page scrolls vertically to accommodate the larger roster. Earlier single-viewport fitting is superseded by this readability preference. All sizing below 1024px is preserved, including 72px mobile portraits and 14px names. CMS fields, content, roles and private academic records remain unchanged.

Validation: production TypeScript/Vite build, Prettier and diff checks passed. Six isolated hierarchy/supplied-roster browser cases passed across desktop, 390px and 320px. Laptop checks at 1024px, 1280px, 1366px, 1440px and 1600px confirmed the enlarged portrait/name sizes and no horizontal overflow. Mobile checks confirmed the existing 72px portraits and 14px names, with all 22 images loading and CMS roster saving intact. Laptop screenshot reviewed.

## Public Research and Extension activities (2026-11-12)

The owner requested a Research and Extension page with native CMS management, supplying the Project KUL-AI photo and the title Knowledge and Understanding of AI Tools and Their Uses. The research-extension Statamic collection owns public activity reports, optional Research/Extension type, cover and additional images, optional date conducted/venue, text and publication controls. Existing application-owned PageReader/ContentData boundaries provide listing/search/pagination and detail routes. Draft, scheduled, expired and archived records use the existing server publication filters; only the CMS admin can write. Academic/student records remain separate.

Website initialization installs the supplied photo and initializes the intro/sample and navigation link once using an independent marker. Existing entries (including drafts), image replacements, changed navigation and deliberate deletions survive later initialization. Release time is publication metadata; the activity's unknown date and venue remain empty. The original supplied photo remains in resources/research-extension. Shared public navigation uses the mobile drawer below 1440px so the additional link fits, with a wider desktop navbar. CMS navigation labels and the page introduction remain editable.

Initialization also refreshes a stale Stache on first installation and merges the new navbar link into the actual saved settings file. A regression check covers direct file edits made after settings were cached. The existing local CMS settings were restored after this issue was found during verification.

Validation: production TypeScript/Vite build, scoped Pint, Prettier and diff checks passed. Focused backend runs cover five ResearchExtensionTest cases, native collection CRUD across all eight collections, CMS navigation/content/media and database-free public access. The final five dedicated feature tests passed with 158 assertions. Three isolated browser checks passed at desktop, 390px and 320px, covering navigation, the supplied image, detail view, search, native admin creation/deletion and horizontal overflow. Desktop/phone screenshots reviewed; local content initialized. No remote push or deployment is included.

## Project KUL-AI sample cover in Docker (2026-11-12)

The owner attached the same photo again and requested it in the sample data. Its checksum matches the retained original. Restored only the missing image reference on the locally edited Project KUL-AI entry, preserving the owner's title and other edits. Installed the supplied asset in Docker's separate media volume and corrected ownership of that new media folder for the web user. Docker listing, detail and image requests returned 200 with the expected image reference; no code or database changes were needed.

## Owner-supplied About CCS copy (2026-11-12)

Replaced the About page placeholder with the owner's Program Objectives (four numbered objectives), Program Goal, College Mission and College Vision in the supplied order and wording. The native CMS body field remains the editorial source; its summary describes the new content. Updated resources/content-defaults.json for fresh installations without changing initialization's preservation of existing entries. Docker /about returned 200, with public body text matching the seed copy exactly and all four objectives present. Content-only update; native CMS roles and academic privacy remain unchanged.

## Hide the homepage portrait on phones (2026-11-12)

The owner requested removing the foreground student photograph in mobile view. app.css hides the portrait frame below 768px, allowing the hero to end after its text and actions without an empty image row. Tablet/desktop presentation and the supplied campus background remain; the CMS-selected portrait is retained for larger viewports. Updated existing hero/polish browser expectations for the mobile visibility change. No content, role or academic privacy changes.

Validation: production TypeScript/Vite build and diff checks passed. Three isolated hero browser checks passed at 1440px, 390px and 320px, confirming the desktop portrait remains visible, mobile portraits have no layout space, action links remain available and there is no horizontal overflow. Mobile screenshot reviewed.

## Restore homepage portrait sizing (2026-11-12)

The owner reported that the homepage student photograph was zoomed in and requested its original sizing. Removed the 1.12 image transform and restored the earlier desktop column ratio of 1:1.15 and 40rem portrait width limit. The original photograph, campus background, gradient blend and existing phone visibility remain. Only presentation changes; native Statamic ownership, content boundaries and academic privacy are preserved.

Validation: production TypeScript/Vite build and diff checks passed. Standalone checks using the built stylesheet passed at 1440px, 1024px, 768px, 390px and 320px, confirming no image scaling, matching frame/image widths, retained phone hiding and no horizontal overflow. The live Docker/Vite preview loaded inconsistently and timed out, so a complete live-page browser pass is not claimed.

## Final project paper from the supplied course guide (2026-11-12)

Prepared a 35-page project paper in docs/paper using the seven-page FINAL PROJECT REQUIREMENTS.pdf, current routes/services/migrations and dated verification records. Deliverables include editable DOCX, fixed PDF, source manuscript, ten design/wireframe figures and a guide-coverage matrix. The revenue model and financial figures are explicitly proposed assumptions; no billing, live-delivery, survey, performance or institutional-acceptance result is fabricated. Five authenticated roles and the retirement of the grade interface match the current implementation. Title-page authors come from README; instructor and submission date remain marked for completion.

Validation: the PDF has 35 pages with all section headings in their expected positions and ten figure captions. Print-source measurements found no vertical or horizontal overflow. Selected full pages and contact sheets were reviewed; the DOCX XML is valid and contains 17 tables, 11 embedded images and separate front/main numbering sections. Application dependencies and runtime files were not changed; generator packages are isolated in ignored testing storage. No application tests, pushes or deployments were needed for this documentation task.

## Actual UI screenshots in the SIA presentation (2026-11-12)

Owner requested the PPT UI match the actual website. Replaced the interface schematic with three screenshot slides for public desktop/mobile, student overview and native CMS overview, increasing the local deck/PDF from 16 to 18 slides. Captures render the current application without reconstructing controls; protected screens use isolated synthetic accounts and no real student records. Images retain original proportions and are embedded byte-for-byte. Screenshot provenance and validation are in docs/presentation/screenshots. The prior cloud Canva copy is separate and unchanged.

Validation: the production frontend build and isolated capture passed. Installed Microsoft PowerPoint opened the updated deck and exported an 18-page PDF; all slides were rendered and the UI slides visually reviewed. Four embedded image hashes match the original captures. Source syntax, formatting and diff checks passed. No application UI, live account, database, push or deployment changes were required.

## Modern bullet-form Canva presentation (2026-11-12)

Redesigned the 18-slide SIA deck with larger headings, consistent spacing, concise native bullet paragraphs and the CCS palette. Architecture and data-flow diagrams retain their visual structure. All four actual application screenshots are embedded unchanged and retain their proportions. Authors follow the owner's latest Canva title-slide edits: Jeremie Bacay and Harry Olores. The revision is a separate Canva design (DAHat3Q6Qdo), preserving the earlier copy. Editable PowerPoint, PDF, contact sheet, generator and validation record are in docs/presentation under MinSU_CCS_SIA_Modern.

Validation: installed PowerPoint exported all 18 slides; all-slide renders and selected full slides were reviewed and crowded bullet spacing corrected. Native bullet XML and all four screenshot hashes passed verification. Canva import confirmed 18 pages; selected imported text, author names and page previews were checked. No runtime application changes, full application test run, push or deployment were needed.

<<<<<<< HEAD
## Production collection schema deployment repair (2026-11-13)

The latest main deployment failed during website initialization because shared CMS content retained the previous release's collection definitions and lacked research-extension.yaml. The failure correctly retained maintenance mode, producing HTTP 503. Recovered production by installing only the missing packaged definition under the deployment lock, then redeploying the original checksummed main artifact through the existing backup, migration and live-check procedure.

Collection definitions directly under content/collections now participate in the existing three-way schema synchronization, using .content-seed after deployment links shared content. Nested entries and initialization markers are excluded. Existing CMS definition edits remain preserved when code is unchanged, and conflicting edits stop deployment before maintenance. Roles, relational records, grade privacy and Statamic ownership remain unchanged.

Validation: seven focused deployment tests passed with 34 assertions, including a packaged new collection, read-only preflight, owner entry/definition preservation, marker exclusion and schema conflict rejection. Scoped Pint and diff checks passed; the patched preflight also passed against live shared content. Recovered main commit 3679034806a794c19164b97cd384f00de9451454 passed the deployment's public, authentication and private-path checks; independent HTTPS checks confirmed 200 for homepage, health, research listing/detail, login and registration, guest redirects for protected workspaces and 403 for private files. Local full deployment-unit execution stalled in the existing application-bootstrap case; focused tests completed using an isolated CLI configuration. GitHub Actions runs the full SQLite/MySQL suites and production build for the permanent repair.
=======
## Local Docker homeroom demo account (2026-11-13)

Owner requested the missing local homeroom treasurer. Provisioned the documented demo identity through the trusted CLI ProvisionStaffAccount service, scoped to Third year / F1, after a private SQLite backup. Verified all pre-existing user rows remained unchanged. Retained its bootstrap settings in ignored .env.docker and its credential in Docker private storage. No credentials are added to tracked files.

Validation: account eligibility, documented password hash, exact year/section assignment and audited creation were verified. An HTTP sign-in reached /fines, which rendered the homeroom workspace and class scope; /cp and /super-admin/dashboard returned 403. The verification session was logged out. Local Docker account/configuration only; live data, application code, migrations and Statamic ownership are unchanged. No push or deployment is included.

## Homeroom student dropdown for fines (2026-11-13)

Owner requested an actual dropdown instead of free-text student numbers for homeroom treasurers. The shared fine form now renders a required native select only for that role, showing student number and name from the existing FineAccess year/exact-section scope. Other fine workspaces retain their existing input. Old input and edit selections are preserved; empty classes explain the missing roster and disable recording, including after browser page restoration. Fine-form JavaScript supports both selectors and preserves contextual help. The scoped validation message asks the treasurer to select from the assigned class. Existing server validation and transactional scope checks remain authoritative; no new student or academic record is created.

Validation: TreasurerScopeTest and FinesRoleTest passed 16 tests with 208 assertions, including dropdown privacy across years/sections, exact section matching, escaped names, selection persistence, empty assignment and rejection after a student's class changes. Isolated browser checks passed at 1440px, 390px and 320px, covering selection, save, edit and horizontal overflow; desktop and phone captures were reviewed. The first mobile run saved the record but missed transient flash text; the final checks assert persisted create/update results and all three passed. TypeScript, scoped Pint, JavaScript syntax, Prettier and diff checks passed. Applied the two Blade templates, request message and standalone script to the running local Docker app and cleared compiled views. Its Year 3 / F1 account currently has no matching students, and HTTP checks verified the new empty dropdown and protected workspace. Live data, CMS editorial ownership and grade privacy remain unchanged. No remote push or live deployment is included.
>>>>>>> ab50111fab905953bd97a996cb91bcb41b5ef3c1

## Temporarily remove page loader and close officer footer gap (2026-11-16)

Owner requested removing the circular full-page loader on initial opening and navigation. The shared Blade partial now renders no overlay or loading attribute, including Laravel administration pages. Existing scroll motion and the lightweight Inertia progress bar remain available. On /its-officers only, the section fills the main area and meets the footer directly; footer motion is clipped to prevent overflow below the page. Native CMS officer editing, academic privacy and editorial ownership are unchanged; this remains Statamic-ready.

Validation is covered by the existing page-experience browser checks updated for overlay absence during delayed boot/navigation and an officers footer continuity check on desktop/mobile and tall viewports.

Verification completed: TypeScript/production build, scoped Prettier and git diff checks passed. Across 24 focused Chromium cases at 1440px, 390px and 320px, 21 passed initially; the two mobile spacing checks passed after overriding the existing mobile footer margin, and the remaining boot failure during asset rebuilding passed after the build finished (3/3 rerun). Laravel artisan serve timed out locally, so browser checks used a temporary direct PHP server configuration, now removed. No push or deployment was performed.

## Distinct homepage announcements and events (2026-11-16)

The owner found the paired homepage lists confusing on desktop and mobile. Announcements now use a white notice panel with a yellow top border, publication labels and an optional first-item thumbnail. Upcoming events use a separate pale green calendar panel with Manila-timezone month/day blocks, full dates and venues. Each panel has its own description and collection link below its entries. Wider desktops place the panels side by side; screens below 1024px stack announcements before events. Full titles wrap, summaries remain bounded, and existing detail links and category-specific empty states remain available.

This changes CollegeUpdates.tsx and its scoped app.css rules only at runtime. Existing typed content props, server publication/audience filters, native Statamic editing, supplied campus assets, roles and academic privacy remain authoritative; the change remains Statamic-ready. Browser coverage uses isolated CMS content for navigation and synthetic page props for three-item lists, long titles, optional images, missing event dates, timezone boundaries, keyboard focus and responsive positioning. Service workers are blocked in this test file so checks render the current production bundle instead of cached assets. The existing footer-install assertion now follows the current hidden-until-offered control. No push or production deployment is included.

Validation: TypeScript and production Vite build passed, along with scoped TypeScript formatting and git diff checks. All six focused Chromium cases passed at 1440px, 390px and 320px. After visual review, mobile event titles were expanded below their date row to use the full panel width; the production build and all three layout cases passed again. Desktop and phone screenshots were reviewed. Physical-device and production acceptance remain unverified.


## Treasurer class filters and fine movement history (2026-11-17)

Owner requested year/section filtering in society fine records and movement history for both society and homeroom treasurers. The shared FineReports query validates year level (1-4) and section and intersects filters with FineAccess, including archived semester records. Filters persist across search, status tabs, pagination and edit/cancel links. Summary cards continue to show all current records in the actor's authorized scope, independently of table filters. Society/admin/super-admin presenters receive class selectors; homeroom retains its fixed class boundary even with manually altered query parameters.

Movement history is a read-only, paginated fines-only view of existing relational audit_logs. It shows actor, role at the time of new movements, Manila timestamp, fine/audit identifiers and before/after changes. SaveFine records all editable fine fields in the same transaction as each save, including payment/waiver/reopening, references and staff notes. CMS semester resets retain their batch audit and now add a per-fine archival movement in the same transaction, without exposing the private reset reason or college batch totals to homeroom. Students still never receive staff notes or these audit payloads. Older audit entries retain their original limited metadata; unavailable historical details are explicitly labeled, with no fabricated backfill. Existing historical resets are not backfilled.

Homeroom movement visibility follows the current FineAccess student scope, including archived fines. Both the fine's current student and the logged before/after student IDs must be authorized, so reassigning an outside fine into a class cannot expose its former private details. No general audit-log access, new role, migration, dependency or editorial ownership change is introduced. Account provisioning, CMS-only resets and grade privacy remain unchanged. This remains Statamic-ready; fines and their evidence remain Laravel-owned relational records.

Validation: the final sequential fines/role/scope/reset backend suite passed all 34 tests with 492 assertions. The first reset-history text assertion expected an unescaped combined semester label; separate year/semester assertions passed. Six isolated Chromium checks passed at 1440px, 390px and 320px, covering homeroom create/edit/history, society filters, status-link persistence, empty results and overflow. Small-phone captures were reviewed. TypeScript, production Vite build, scoped Pint/Prettier and git diff checks passed. Native Herd PHP stalled with its injected tooling; checks used an isolated PHP configuration. One overlapping diagnostic test hit a Windows compiled-view rename conflict; the completed sequential runs passed. No production data, push or deployment changed. Physical-device and production acceptance remain unverified.


## Dedicated treasurer history and records UI (2026-11-17)

Owner requested a cleaner society treasurer workspace and a separate table-based history page for tracing fines. Both treasurer roles now have a dedicated authenticated /fines/history route and sidebar entry, using the existing FineReports/FineAccess scope. Current fine records link to the history of an individual fine. Existing ?view=activity links remain supported, while generated treasurer history URLs and filter forms use the dedicated route. Account settings remain separate.

The treasurer-only stylesheet presents compact summary totals, aligned year/section/search controls, distinct student/fine-details columns, and Edit/History row actions. The history table shows date/time in Manila, fine/audit numbers, student, movement, before/after previews and recording staff. Native expandable details expose all recorded changes without long cards. Validated fine-number and movement-type filters combine with existing student search and class scope; paginated links preserve those parameters. On phones, tables scroll within their own container and the history table is keyboard focusable. Shared CMS/super-admin history retains its existing routes and receives the table presentation; super-admin current records retain their prior combined student/violation structure.

This is a presentation and read-query refinement. SaveFine/ResetFines evidence, current-scope totals, exact homeroom authorization, grade privacy, CMS-only resets and relational audit ownership remain authoritative. No migration, dependency, production data change or deployment is included. The implementation remains Statamic-ready.

Validation: six Chromium checks passed at 1440px, 390px and 320px for fine creation/editing, dedicated history navigation, expanded before/after evidence, class/action/fine-number filtering, empty results and page overflow. Desktop and phone screenshots were reviewed. A mobile regression with existing rows was traced to absolutely positioned screen-reader labels escaping the table's scroll container; positioning that container preserves the labels and contains overflow. An explicit accessible name on the movement selector keeps its label stable. TypeScript/production build, scoped Pint/Prettier and git diff checks passed. Checks used isolated SQLite/browser fixtures and a temporary PHP configuration without Herd's injected tooling. No production data, push or deployment changed; physical-device acceptance remains unverified.

Final backend verification: all 35 focused fines, role, scope and semester-reset tests passed with 516 assertions. Dedicated-route tests cover fine/action filters, legacy activity compatibility, forced history mode, exact homeroom scope, invalid filters and student/guest denial.


## Hostinger SSH upload reset recovery (2026-11-17)

Owner supplied a GitHub Actions SCP failure with SSH connection-reset/exit 255 and the target's SSH fingerprints. Read-only local checks confirmed the pinned ED25519 key matches the supplied fingerprint and dedicated-key authentication succeeds. A unique temporary file uploaded to the existing private incoming directory passed a SHA-256 comparison and was removed. Production ccs:check reports the schema ready; the active release is still 1b17c5812b28ae14eb18856cf0350bbe2e4fbc89, older than current main e984a9a4d1a94431899fa0cdcc4b3bd4b119d1c6. Local success does not establish whether the original reset was caused by provider throttling, a network interruption or a runner-specific restriction.

The deployment workflow now reuses an SSH master connection when available and sets connection timeout/keepalives. A sourced helper retries only repeatable incoming-directory preparation and SCP uploads on exit 255, with four total attempts and bounded 10/20/30-second delays. Other failures stop immediately. The final remote deployment invocation remains outside retries to avoid replaying migrations or activation after an ambiguous disconnect. Strict pinned host identity, dedicated-key-only authentication, checksum verification, backup/migration safeguards and serialized main deployments remain unchanged. The operations guide explains that a new run on the updated commit is needed; rerunning an older workflow cannot load this fix.

This changes workflow transport, a small shell helper, deployment tests and documentation only. No credentials, production configuration, application data, CMS ownership or grade privacy change. The application remains Statamic-ready. No push or production activation is included.

Validation: all 10 Hostinger deployment tests passed with 52 assertions, including real Bash execution for transient recovery, exhausted retries, permanent failures and argument preservation. Workflow YAML parses and both the extracted transfer step and helper pass Bash syntax checks; scoped Pint and git diff checks pass. The live pinned-key login, SCP checksum probe and read-only production schema check passed. GitHub-runner execution of the updated workflow remains unverified.


## Student dashboard fine and violation preview (2026-11-17)

Owner requested that students see their own fines and violations directly on the dashboard. StudentFines now supplies a bounded five-record preview of current fines, with unpaid records first, then newest issued date/ID. Identity comes exclusively from the authenticated approved student; supplied student/user/fine identifiers do not retarget the query. The response selects only student-visible fine fields and normalizes preview amounts to two decimal places. Private staff notes, update actors, other students' charges and archived semester records are excluded. Existing current-balance totals remain authoritative and are independent of the preview limit and college-content search.

StudentOverview renders My fines & violations after the existing service cards, including each violation, amount, status, issued date and fine number. A View all fines link opens the existing own-record page, including its previous-semester navigation. Empty current ledgers display a clear empty state. The responsive list uses the supplied student workspace styling and existing Panel/StatusBadge/currency/date helpers. This changes the student fine reader, dashboard presenter/props, overview component and scoped stylesheet, with focused tests/docs. No role, write permission, migration, provider, CMS ownership or grade-privacy changes are introduced; this remains Statamic-ready. No production data, push or deployment is included.

Validation: 17 focused fines/semester-history backend tests passed with 332 assertions, including ownership, forged identifier rejection, the five-record limit, unpaid-first ordering, archive exclusion, empty/missing-student profiles, full-list access and private-field exclusion. Three isolated Chromium cases passed at 1440px, 390px and 320px for treasurer entry to student dashboard display, violation/amount/status/date rendering, staff-note absence, full-list navigation and horizontal overflow. Desktop and phone panel captures were reviewed. TypeScript/production build, scoped Pint/Prettier and git diff checks passed. Production and physical-device acceptance remain unverified.
