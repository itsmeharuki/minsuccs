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

## ADR 015 — Student profile photo upload with client-side optimization (2026-10-20)

Owner requested profile picture upload on `/student/profile` optimized to eliminate upload delays.

- Client-side optimization (`resources/js/lib/image-optimizer.ts`): Crops center 1:1, resizes to 400×400px, and encodes to WebP at 0.85 quality in milliseconds using HTML5 Canvas. A 5–15 MB raw camera photo is reduced to ~30–50 KB before transmission, eliminating network bottlenecks and submission lag.
- ProfileAvatarEditor component (`resources/js/components/student/ProfileAvatarEditor.tsx`): Supports drag-and-drop or file picker, instant local preview, size savings indicator, save/cancel controls, and photo deletion.
- Persistence: Nullable `avatar` string column added to `users` table via migration `2026_10_20_000002_add_avatar_to_users_table.php`. Files stored in `storage/app/public/avatars/`; old avatar files removed upon replacement or deletion.
- Integration: `HandleInertiaRequests` shares `avatar` in `auth.user.avatar`. `PortalLayout` header reflects the uploaded avatar in the navbar profile circle.
- Statamic readiness: Academic records and identity remain strictly in Laravel Eloquent/MySQL; Statamic readiness is fully preserved.


## ADR 016 — Student fines, manual entry (2026-10-27)

Owner requested fines management in the admin console, with spreadsheet import to follow later; for now entry is manual. Fines are student records, so they live in a relational `fines` table (never CMS content), like grades.

- Schema: `fines` (student, violation, amount `decimal(10,2)`, issued date, status `unpaid|paid|waived`, settlement date, receipt/approval reference, admin-only notes, `source manual|import`, updated_by). `source` exists so a later import can be told apart from manual entry; only `manual` is written today.
- Admin (`/admin/fines`): totals (unpaid amount, students with unpaid fines, collected), search by name, student number or violation, status filter, record and edit forms. Students are matched by institution-issued student number. Fines are never deleted; waiving cancels one. Every create/update writes a `fine.created`/`fine.updated` audit entry with amount and status change. Settlement date defaults to today and is cleared when a fine is reopened.
- Students (`/student/fines` and a dashboard card) see only their own fines. Identity comes solely from the authenticated user (`StudentFines`); notes are not exposed to students.
- The admin dashboard shows the same fine totals.
- No upload control is shown until the import is built (ADR 002: no fake controls). The planned import should preview rows, report unknown student numbers and duplicates, and commit in one audited transaction.

Statamic readiness unchanged.
