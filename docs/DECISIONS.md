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

