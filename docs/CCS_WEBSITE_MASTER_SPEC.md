# CCS Website — Master Development Specification

> Project: Mindoro State University — College of Computer Studies (CCS) Website and Student Portal  
> Status: Initial development blueprint; institutional details and academic policies require verification.  
> Primary agent: Codex CLI  
> Rule: This document is the project's source of truth unless the project owner explicitly approves a revision.

> Approved update (2026-11-05, ADR 073): the owner temporarily removed grades and teacher/grade-update features from this website. The student grades screen, navigation and dashboard action are retired; its former URL returns 404 without reading grades. Existing relational records and their privacy rules remain preserved. No teacher account role is introduced. All active roles retain scoped searchable records and balanced responsive workspaces. This supersedes older requirements to expose a student grades screen.
> Approved update (2026-11-06): students may update their own names, year level (1-4) and section through My profile. Student ID, MinSU email and program remain protected. Assignment changes are audited and current homeroom scope follows the saved year/section; existing fine records and grade privacy remain unchanged. See the student assignment self-service decision.

> Approved update (2026-11-03, ADR 060): `society_treasurer` replaces existing `fines` accounts and manages fines across all year levels/sections. `homeroom_treasurer` manages only its assigned year and exact section, including totals/history and writes. Both remain Laravel-only with no grades/CMS/provisioning access. Only super admins create staff accounts; homeroom assignment is required. Existing student approvals, CMS-only semester resets, privacy and single-Core-admin boundaries remain unchanged.

> Approved update (2026-10-29, ADR 029): public website copy/identity, dean message/photo, statistics, contact, navigation and footer are CMS-authored. Native image fields support faculty portraits/positions, content covers and gallery albums. Existing static copy/supplied images are initialized without replacing owner edits. Academic data remains relational and the single-Core-admin boundary is unchanged.

> Approved update (2026-10-28, ADR 024): portable Docker development uses SQLite for relational application records and includes the existing Laravel/Statamic dependencies. Fresh Docker databases seed only admin, super_admin and fines staff. Existing MySQL installations and the production shared-hosting target remain separate; academic data never becomes CMS content.

> Approved update (2026-10-28, ADR 023): the owner authorized a fourth application role, `fines`, to record and update student fines/school charges in Laravel `/fines`. It has no CMS, grade, student-approval, audit-log or staff-provisioning access. Its records use the shared relational fines module and are visible to admin/super_admin and the owning student. This supersedes older exactly-two/three-role restrictions; the one-CMS-admin quota is unchanged.

> Approved update (2026-10-28, ADR 021): only one application `admin` is a Statamic Core CMS identity. `super_admin` uses the CMS-independent Laravel `/super-admin` area and is denied `/cp`. Students remain Laravel-only identities. Shared academic services preserve approvals, fines and grade privacy. This supersedes older references to super-admin CMS access. Statamic remains installed; its later removal requires a separate editorial migration.

> Approved update (2026-10-26): the owner authorized installing Statamic 6 and moving existing admin functions into its native `/cp` control panel. This supersedes deferred-installation instructions below. Public/student routes and academic ownership remain unchanged. See ADR 015 and [migration operations](STATAMIC_MIGRATION.md).

> Approved update (2026-10-26, ADR 016): the owner authorized public student registration with email OTP followed by admin approval, and two CMS account levels (`admin` and `super_admin`). There are now three application roles including `student`. Existing full-access admins become super admins. These requirements supersede the earlier two-role and no-registration restrictions below. Academic privacy/ownership remains unchanged.

> Approved update (2026-10-30, ADR 046): academic student program labels use a relational academic_programs catalog and foreign key, independent of public CMS program pages. Schema readiness checks relationships and unique keys. Local/prod share versioned migrations through main deployment with separate records. The owner approved README staff credential parity for this demo; the one-Core-admin and academic privacy boundaries remain unchanged.

## 1. Mission and boundaries

Build a responsive, accessible, secure department website for Mindoro State University College of Computer Studies, combining public department information with a protected student portal and an administrative content/academic management interface.

**Exactly two authenticated roles:** `admin` and `student`. Anonymous visitors are not a third role and can view published public content without signing in. Do not create faculty, registrar, editor, or super-admin roles without approval.

This is a departmental website, **not** an official university-wide student information system. Academic records must only be managed with explicit university authorization and approved processes. Do not imply that this website is officially endorsed until authorization is confirmed.

### Reference websites
- Functional/content inspiration: https://ccs.cpu.edu.ph/ — department overview, academic programs, faculty and staff, news, events, contact.
- Institutional visual inspiration: https://www.minsu.edu.ph/ — university identity, navigation patterns, hero sections, news and events.
- Use these as inspiration, **not** for copying code, copyrighted photography, copywriting, or layouts pixel-for-pixel.
- Prefer authentic MinSU and CCS assets provided or authorized by the department. Use the official MinSU logo only when permitted; preserve its proportions and colors. Do not redraw, recolor, or invent an official seal. If assets are missing, provide clearly labeled placeholders.

## 2. Technical direction

**Approved target stack (do not substitute without owner approval):**
- Laravel 13, PHP 8.3+ (prefer supported PHP 8.4/8.5 where hosting allows), MySQL 8+
- Inertia.js 2 + React + TypeScript (pin compatible versions; do not scaffold Inertia 3 while targeting Statamic 6)
- Tailwind CSS and accessible reusable UI primitives (e.g., shadcn/ui)
- Laravel authentication, policies, validation, queues where supported, notifications, and filesystem abstraction
- Vite; responsive, progressive enhancement and server-side authorization
- CMS roadmap: **Statamic 6 integration in a later phase**, not installed by default now. Design editorial content boundaries for an in-place installation into the same Laravel application. Check license, hosting, and package compatibility before activation.

**Deployment:** Must be deployable to the approved hosting environment. Confirm PHP extensions, scheduler/cron, queue driver, writable storage, SSL, mail, database, backup, and deployment strategy before committing to dependencies. Prefer no mandatory Redis or always-running queue worker on shared hosting.

Do not assume a fresh repository. First inspect existing files, conventions, package versions, database migrations, and deployment constraints. Reuse existing architecture wherever reasonable.

## 3. Information architecture

### Public site (no authentication)
- `/` — landing page
- `/about` — college overview, history, vision, mission, values; content verified by CCS
- `/programs` and `/programs/{slug}` — approved academic programs; do not assume all programs offered by CPU are offered by MinSU CCS
- `/faculty` — approved faculty/staff directory with consent and approved information
- `/announcements` and `/announcements/{slug}` — published public announcements
- `/news` and `/news/{slug}` — published news and updates
- `/events` and `/events/{slug}` — upcoming and past events, optionally calendar view
- `/gallery` — approved photos and albums
- `/contact` — department contact information, map if verified
- `/login` — student/admin login, or separate entry routes sharing the same authentication core

Header: MinSU brand identity + clear CCS label, desktop navigation, mobile menu, prominent portal sign-in. Footer: verified contact details, links, privacy notice, copyright, accessibility statement.

### Student portal (`student` only)
- `/student/dashboard` — personalized greeting, recent targeted announcements, upcoming events, grade-release status
- `/student/grades` — **read-only**, own released grades grouped by academic year, semester/term, and subject
- `/student/announcements` — public and student-targeted announcements
- `/student/events` — event listings and details
- `/student/profile` — own approved profile fields; restrict editing of institutional identifiers
- `/student/settings` — password update and available account-security controls

### Admin console (`admin` only)
- `/admin/dashboard` — counts, recent changes, upcoming events, unpublished items, grade upload status
- `/admin/students` — list, search, import, create, update, deactivate; enrollment/term association
- `/admin/subjects` — subjects/courses and term offerings (simple academic catalog)
- `/admin/grades` — grade entry, imports, review, publication, correction, audit history
- `/admin/announcements` — create, edit, schedule, publish, archive, target audience
- `/admin/news` — content management
- `/admin/events` — event creation, date/time/location, publication and cancellation
- `/admin/pages` — public page content via CMS/content module
- `/admin/media` — media library, validation, captions and alt text
- `/admin/faculty` — public directory management (no faculty login)
- `/admin/programs` — approved academic program content
- `/admin/audit-logs` — read-only security and academic change log
- `/admin/settings` — branding references, contact info, site preferences; no unsafe arbitrary code entry

No extra modules (payments, chat, attendance, LMS, online enrollment, faculty portal) unless explicitly requested.

## 4. Role and access matrix

| Capability | Anonymous | Student | Admin |
|---|---|---|---|
| Read published public content | Yes | Yes | Yes |
| Read own released grades | No | Yes | No default student impersonation |
| Read another student's grades | No | No | Only authorized academic administration |
| Edit grades | No | No | Yes, with review/audit controls |
| Manage student accounts | No | No | Yes |
| Manage announcements/events | No | No | Yes |
| Manage public pages/media | No | No | Yes |
| View administrative audit logs | No | No | Yes |

**Every privileged action requires server-side authentication and authorization.** Never rely on hidden frontend controls or client-provided student IDs for authorization.

## 5. Grade management — critical workflow

### Core concepts
- A student has a stable institution-issued identifier, not necessarily identical to the application's database ID.
- Grades are linked to a student, an approved subject offering, and an academic term.
- Academic terms contain academic year, semester/term label, and publication rules.
- A grade has a configurable institution-approved grading representation; do **not** hardcode `1.00–5.00`, GPA formulas, pass/fail thresholds, or release policy before verification.
- Grades must not be public or indexed by search engines.

### Administrative workflow
1. Admin creates or selects academic term and subject offering.
2. Admin adds students and approved subject enrollments or imports roster.
3. Admin enters grades manually or uploads CSV/XLSX using a preview and validation step.
4. Validate identifiers, offering/term match, duplicates, allowed values, and conflicts. Reject invalid rows with actionable per-row errors.
5. Admin reviews a summary and confirms the import. Changes are applied transactionally, with idempotency protection for repeated uploads.
6. New/changed grades remain `draft` until the authorized admin explicitly publishes them.
7. Publishing makes grades visible **only to the owning student**. Provide explicit confirmation, scope, and audit trail.
8. Corrections require reason, old/new values, actor, timestamp, and re-publication policy. Never silently overwrite academic history.

For initial two-role MVP, admin handles entry and approval. This is a system workflow, not a substitute for university academic sign-off. Before launch, obtain approval for who may encode, approve, publish, and correct grades.

### Student view
- Show academic year, term, subject code/title, units if approved, released grade, release date and clear empty states.
- No grade editing, cross-student search, bulk export of others' records, or guessing grades via sequential IDs.
- Hide drafts/unreleased entries at the query/policy layer, not just in the UI.
- Display explanatory note that official records are governed by MinSU policy; avoid falsely claiming a portal screenshot is an official transcript.

## 6. Content management system (CMS)

The CMS manages **editorial content**, not grades or sensitive student records. Grade/student administration remains a separate, tightly controlled Laravel domain module.

### Managed content
- Landing page hero slides, banners, calls to action
- About, history, mission/vision, college highlights
- Academic program descriptions
- Faculty directory profiles approved for public display
- News, announcements, events, gallery
- Navigation labels, footer links, verified contact information

### Content workflow
- Draft → scheduled (optional) → published → archived
- Slugs, rich text with sanitization, cover image, author/editor attribution, timestamps
- Audience: `public`, `students`, or `both` for announcements; admin preview for unpublished content
- Featured/pinned content with expiry date
- Pagination, search/filter, SEO metadata for public pages only
- Prevent publication of internal records through generic CMS fields or media URLs

**Integration boundary:** CMS content services/repositories supply the public React/Inertia pages; student and grade services use separate authorization policies, models, validation, and database access paths. Avoid unnecessary duplicated content tables if a selected CMS already owns them.

### Future Statamic integration contract (mandatory from day one)

**Target:** Add Statamic 6 to the existing Laravel 13 monolith without rebuilding the React + TypeScript frontend or migrating sensitive academic records into CMS storage. Official documentation currently confirms Laravel 13 support for Statamic 6 but warns that **Inertia 3 is not supported**; keep **Inertia 2** until a future tested compatibility upgrade is explicitly approved. Sources: https://statamic.dev/getting-started/installing/laravel and https://statamic.com/blog/statamic-supports-laravel-13.

**Architecture boundaries**
- `app/Domain/Academics/`: students, enrollments, subjects, grades, approvals, audit trails. Laravel Eloquent/MySQL only; Statamic never owns or exposes these records.
- `app/Domain/Content/`: stable, application-owned content DTOs, interfaces and publication/audience rules; no Statamic facade or entry types outside adapters.
- `app/Infrastructure/Content/Database/`: first-phase Eloquent adapters for editorial records if persistence is required before Statamic.
- `app/Infrastructure/Content/Statamic/`: future Statamic adapters implementing the exact same contracts. Create this directory only when needed; do not introduce fake integration code or unused dependencies.
- `app/Http/Controllers/Public/` and `app/Http/Controllers/Student/`: depend on content query contracts, not CMS implementation details.
- `resources/js/`: Inertia React TS presentation only; consume stable typed page props and view models, never Statamic-specific raw payloads.
- `app/Providers/ContentServiceProvider.php`: bind content interfaces to current adapter via configuration; change binding, not callers, during CMS adoption.

**Minimum content contracts:** `PageReader`, `AnnouncementReader`, `EventReader`, `NewsReader`, `MediaUrlResolver`; introduce write interfaces only for features actually implemented. Use typed immutable DTOs (`PageData`, `AnnouncementData`, `EventData`, `NewsData`) and explicit visibility filters (`public`, `students`, `both`). The adapters must return only published content permitted for the authenticated audience. Normalize rich text and media references before passing props to React; sanitize rendered HTML and never trust arbitrary editor markup.

**Editorial ownership and migration strategy**
1. During the initial build, store required editorial content in focused MySQL tables with stable UUIDs or slugs and explicit publish state. Avoid building a full custom page-builder that Statamic will replace.
2. Keep academic/admin account tables in MySQL permanently. Plan Statamic editorial collections/blueprints for `pages`, `news`, `announcements`, `events`, `programs`, `faculty`, and `gallery` as appropriate; model visibility, schedule, and assets deliberately.
3. When enabling Statamic, decide flat-file vs database content storage after assessing hosting, deployment and editorial concurrency. Statamic defaults to flat files in an existing Laravel app; do not assume content is stored in MySQL.
4. Write an idempotent content migration/importer with dry-run, mapping reports, slug collision handling, asset validation, and rollback plan. Switch reads using an adapter/config toggle only after parity tests; prevent dual-write and duplicate content sources.
5. Preserve existing public URLs, React components, Inertia props, auth and grade workflows. Avoid introducing separate headless infrastructure unless there is a demonstrated requirement.

**Routing and administration**
- Reserve a future Statamic control-panel namespace (e.g. `/cp`) and protect it with its own authenticated authorization. The same person may hold the existing `admin` role; do not create a third application role.
- Keep `/admin/grades`, `/admin/students`, `/student/*`, and related academic routes under Laravel. After integration, editorial admin navigation can link to Statamic CP instead of duplicating page editors.
- Review Statamic's wildcard/catch-all routing carefully: explicit Laravel routes must remain authoritative. Do not let a catch-all intercept Inertia pages or private endpoints.
- Statamic's control panel uses its own frontend technology; **React + TypeScript remains the public/student/admin application UI**. Do not attempt to rewrite Statamic CP in React.
- Verify database-backed Statamic user integration, role/permission mapping, and CP access before enabling it; avoid parallel user identity stores and accidental student access.

**Security, operations, licensing**
- CMS collections must never contain grades, student identifiers, private transcripts, or unapproved student information. Protect unpublished media, enforce safe upload types/sizes, escape/sanitize content, and invalidate caches on publication changes.
- Evaluate Statamic license tier and feature restrictions before rollout, especially CP permissions and multi-user editing. Do not promise all functionality is free.
- Confirm PHP extensions, Composer, file permissions, persistent content/assets, backups, scheduled publishing, and shared-hosting compatibility. Do not require Redis or persistent workers unless deployment supports them.
- Integration acceptance tests: unchanged public routes and UI, content read parity, role separation, student grade privacy, unpublished content isolation, safe media URLs, redirects, migration rollback, and deployment smoke tests.

**Non-negotiable:** Future Statamic compatibility is an architectural constraint **now**; actual Statamic installation, migrations and licensing are a **separate approved milestone**. Do not add `statamic/cms` prematurely.

## 7. UI/UX design system

### Design intent
Modern institutional website: professional, welcoming, high readability, not an e-commerce dashboard. Reference MinSU's academic visual language and CPU CCS's information architecture without cloning either.

### Color direction (provisional tokens, not official university palette)
- CCS primary yellow: `#F4C542`
- Warm orange accent: `#E88B24`
- Deep green: `#176B46`
- Dark ink: `#17212B`
- Surface: `#FFFFFF`
- Soft background: `#F8FAF7`
- Muted border: `#DDE5DC`

Use yellow as the signature department color, green for navigation/selected states and orange sparingly for calls to action. Ensure WCAG AA contrast; avoid white text on light yellow. Validate final tokens against approved department branding.

### Public homepage sections
1. Compact utility bar if useful; university + CCS brand header
2. Clear hero with authorized campus/department image, short verified introduction and useful CTA
3. Quick links: Programs, Announcements, Events, Student Portal
4. About CCS and institutional identity
5. Academic programs (dynamic cards)
6. Latest announcements and news (dynamic, date labeled)
7. Upcoming events (dynamic cards/calendar teaser)
8. Faculty/department highlights if approved
9. Contact and footer

### Dashboard patterns
- Student: compact side navigation on desktop; mobile drawer; dashboard cards, grade tables with responsive stacking, announcement feed and event calendar
- Admin: clear left navigation, global search where relevant, filterable/paginated data tables, safe destructive action confirmations, import preview, content editor, explicit publication states
- Distinguish public website navigation from authenticated portal navigation.

### Interaction standards
- Keyboard accessible; visible focus rings; semantic headings; labeled forms; screen-reader announcements for validation/status
- Responsive at 320px+; no horizontal overflow; touch targets suitable for mobile
- Loading, empty, error, success, unauthorized and offline states
- Skeletons only where they improve perceived performance; reduced-motion support
- No decorative excessive animations, gradients, glows, or unrelated stock imagery
- Reusable UI primitives; consistent spacing, typography, iconography and feedback

## 8. Proposed database domain model

Names are conceptual; align with existing naming conventions and migrations.

| Entity | Key fields / relationships |
|---|---|
| `users` | id, email, password hash, role (`admin`/`student`), status, last_login_at |
| `students` | id, user_id unique, student_number unique, approved name fields, program_id, year_level, status |
| `programs` | id, code, name, description, publication status |
| `academic_terms` | id, academic_year, term_name, start/end, status |
| `subjects` | id, code, title, units if applicable |
| `subject_offerings` | id, subject_id, academic_term_id, section, approved metadata |
| `enrollments` | id, student_id, subject_offering_id, status, unique student/offering |
| `grades` | id, enrollment_id unique, value/remark, status, published_at, version, updated_by |
| `grade_revisions` | id, grade_id, old/new data, reason, actor_id, changed_at |
| `grade_imports` | id, file metadata, uploader, term, state, totals, validation summary |
| `announcements` | id, title, slug, body, audience, status, published_at, expires_at |
| `news_posts` | id, title, slug, body, status, published_at |
| `events` | id, title, slug, description, starts_at, ends_at, venue, status |
| `faculty_profiles` | id, name, position, public biography, approved photo, visibility |
| `media_assets` | id, storage_path, MIME, size, alt_text, visibility, uploader |
| `audit_logs` | id, actor_id, action, subject_type/id, metadata, timestamp, request context |

CMS-managed tables may replace the corresponding editorial entities. Avoid redundant copies. Add appropriate foreign keys, unique constraints, indexes on term/student/status/publish dates, and timestamps. Never store plaintext passwords. Use a migration-based schema; no manual production-only SQL.

## 9. Authentication and security

- Secure session-based Laravel authentication for first-party Inertia app; CSRF protection, secure/HttpOnly/SameSite cookies and HTTPS in production.
- Rate-limit login, password reset, and sensitive endpoints. Use safe, non-enumerating authentication errors.
- Enforce RBAC via middleware **and** policies/service authorization; default deny.
- Student grade queries always derive ownership from the authenticated user, never from a freely supplied `student_id`.
- Admin-only grade imports, edits, publication and exports require authorization, validation and audit logging.
- Protect against IDOR, mass assignment, XSS, SQL injection, CSRF, path traversal, unsafe file uploads, and untrusted rich-text HTML.
- Uploaded files: MIME/signature/size validation, randomized storage names, non-executable storage, malware scanning if infrastructure supports it; private disk and authorized download for sensitive files.
- Do not place student data or grades in public storage, public CDN cache, logs, analytics, or SEO metadata.
- Disable indexing of authenticated pages; apply `Cache-Control: private, no-store` to grades and other sensitive views; clear sensitive state on logout.
- Encrypt backups, protect environment secrets, rotate compromised credentials, use least-privilege DB account.
- Follow the Philippines Data Privacy Act and institution-approved retention, consent/notice, breach response, and data handling policies; confirm requirements with authorized university personnel.
- Seed demo students only with synthetic records. Never publish real grade data or credentials in Git.

## 10. Performance, reliability and maintainability

- Paginate student, grade, announcement, event and audit tables; server-side filtering/sorting with indexed columns.
- Prevent N+1 queries; use eager loading, scoped queries and query plans where needed.
- Cache only non-sensitive published public content with deliberate invalidation after edits.
- Optimize images to modern formats, use responsive sizes, lazy-load below-the-fold media.
- Avoid huge frontend bundles; split heavy admin pages and editors.
- Import large grade files in bounded batches with transaction strategy, preview and error reporting. Choose synchronous/queued approach based on hosting capacity.
- Schedule backups and test restoration; log failures without personal grade data.
- Use centralized exceptions, typed frontend interfaces, reusable validation, service boundaries and consistent API/Inertia response contracts.
- Prefer SOLID, DRY, KISS. No premature microservices, unnecessary abstraction layers, or speculative features.

## 11. Folder organization (adapt to existing repo)

```text
project-root/
├── AGENTS.md
├── docs/
│   ├── CCS_WEBSITE_MASTER_SPEC.md
│   ├── ARCHITECTURE.md
│   ├── DATABASE.md
│   ├── SECURITY.md
│   ├── IMPLEMENTATION_PLAN.md
│   └── DECISIONS.md
├── app/
│   ├── Http/Controllers/{Public,Student,Admin}/
│   ├── Http/Requests/
│   ├── Models/
│   ├── Policies/
│   ├── Services/{Academics,Content,Identity}/
│   └── Actions/
├── database/{migrations,factories,seeders}/
├── resources/js/
│   ├── components/{ui,layout,shared}/
│   ├── features/{academics,announcements,events,content}/
│   ├── layouts/{PublicLayout,StudentLayout,AdminLayout}/
│   ├── pages/{public,student,admin,auth}/
│   └── types/
├── routes/
├── tests/{Feature,Unit}/
└── public/
    └── assets/   # authorized public brand assets only
```

Keep controllers thin. Put grade authorization and domain logic in policies/services/actions. Avoid duplicating CMS functionality and do not introduce a second frontend framework.

## 12. Implementation phases

### Phase 0 — discovery and approvals
- Inspect repo, hosting, current dependencies and existing database.
- Confirm exact MinSU campus/department identity, approved logo/assets, program list, contacts and branding.
- Confirm academic grading scale, term format, grade publication authority, enrollment source, data protection approvals.
- Record Statamic 6 as the future CMS target; verify Laravel 13 + Inertia 2 + PHP compatibility, licensing and hosting constraints.
- Produce `docs/ARCHITECTURE.md`, `docs/DATABASE.md`, `docs/IMPLEMENTATION_PLAN.md`, and ADRs for major decisions.

### Phase 1 — foundation
- Laravel/Inertia/React TypeScript setup or align existing app.
- Design tokens, layouts, authentication, two-role access controls, database migrations, synthetic seed data.
- Public site shell and reusable components.

### Phase 2 — public content + CMS-ready editorial layer
- Public pages, programs, news, announcements, events, faculty, gallery, contact.
- Minimal editorial administration, media management and publication lifecycle through CMS-agnostic content contracts; do not install Statamic yet.

### Future Phase — Statamic 6 adoption (requires explicit approval)
- Confirm supported dependency matrix and licenses; back up content, assets, database, and application.
- Install Statamic into the existing Laravel 13 app; configure collections, blueprints, assets, editorial access and safe routing.
- Import editorial content, swap content adapters, preserve URLs and React/Inertia props, run privacy/regression tests, and document rollback.

### Phase 3 — student portal
- Student profile/dashboard, scoped announcements/events, read-only released grades.

### Phase 4 — academic administration
- Students, terms, subjects, enrollments, grade entry/import preview, publish/correct, audit trail.

### Phase 5 — production readiness
- Authorization and privacy review, tests, performance checks, backup/restore, accessibility, deployment docs and UAT.

## 13. Acceptance criteria

- Visitors can navigate all published public content without login.
- Exactly `admin` and `student` authenticated roles exist.
- Student A cannot view or infer Student B's grades through UI, URL manipulation, network requests, exports, or search.
- Draft grades are invisible to students until explicitly published.
- Admin can import grades with preview, row validation, conflict detection, safe commit and correction history.
- Announcements/events edited by admin appear in the intended public or student-facing views according to publication/audience rules.
- Admin CMS content does not bypass academic authorization.
- Layout works on mobile, tablet and desktop, including keyboard navigation.
- Production configuration has HTTPS, secure sessions, rate limiting, safe file handling, private grade storage and tested backups.
- Automated tests cover role boundaries, grade ownership, draft visibility, publishing, import validation, and content visibility.

## 14. Codex execution protocol (mandatory)

Before **every** task:
1. Read `AGENTS.md`, this master specification, and relevant docs/decisions.
2. Inspect affected existing code and tests. State impacted files, dependencies, authorization rules, and risks.
3. Implement only the requested scope. Do not add unrelated roles, screens, packages or architecture changes.
4. Reuse shared components and domain services; avoid duplicate business rules.
5. Write or update tests for the changed behavior, especially authorization and grade access.
6. Run relevant formatter, static/type checks, tests and production build when available; report actual results and blockers honestly.
7. Update docs and `docs/DECISIONS.md` when decisions, data contracts, workflows, or assumptions change.
8. Summarize modified files, verification, remaining risks and next recommended task.

**Conflict resolution:** Explicit latest owner instruction > approved architecture decisions > this specification > local implementation assumptions. If a request changes grade privacy, role boundaries, CMS ownership, or deployment architecture, identify the conflict and ask for approval before implementing.

**Coding requirements:** Explicit types, modular design, minimal high-value comments, no placeholder security, no mock records presented as real, no secret commits, no silent destructive migrations, no breaking existing functionality without approval.

## 15. Questions requiring owner/institution confirmation

1. Which MinSU campus and exact official department/college name should appear on the site?
2. Is the official MinSU logo authorized for use, and is there a separate CCS logo?
3. Which programs are officially offered by this CCS department?
4. What is the approved grade scale, term structure, source of student records, and official publication/correction policy?
5. Who is institutionally authorized to administer grades with only one `admin` role?
6. Is the project for demonstration, internal departmental use, or official production use with real student data?
7. Which hosting plan and future Statamic licensing budget apply? (Statamic installation is deferred.)
8. Are email verification, account provisioning, password resets and student IDs provided by the institution?

Until confirmed, use configurable values and clearly marked sample content; do not fabricate official data.

## 16. First prompt for Codex

```text
Read AGENTS.md and docs/CCS_WEBSITE_MASTER_SPEC.md in full. Treat them as project-wide requirements. Inspect the existing repository before changing files. Start with Phase 0: assess current stack, architecture, hosting compatibility, authorization risks, CMS options, and missing institutional decisions. Create a concise implementation plan and propose the smallest safe Phase 1 milestone. Do not implement grading with real student data, add extra roles, or invent official MinSU content. Ask only blocking questions before scaffolding.
```

## 17. Suggested AGENTS.md bridge

```md
# Project Agent Rules

Read `docs/CCS_WEBSITE_MASTER_SPEC.md` at the beginning of every task. This is the project-wide source of truth. Read `docs/DECISIONS.md` before architectural changes. Enforce exactly two authenticated roles (`admin`, `student`); public visitors need no account. Treat grade confidentiality, ownership, publication state, and academic audit trails as critical invariants. Keep CMS/editorial content separate from academic records. Preserve approved MinSU branding and the yellow/orange/green design direction. Implement only requested scope, update relevant tests and documentation, and report verification results. Never invent official data, student grades, institutional approval, or security compliance.
```

## Owner-approved PWA and notifications extension (2026-10-30, ADR 049)

The application supports installation and a generic offline screen without offline academic/CMS data. Approved students opt in per browser to generic college alerts. Admin/super_admin can queue important updates and timed reminders linking to authorized portal pages; actual editorial information remains CMS-owned. Delivery uses persistent VAPID identity and a minute scheduler. See docs/PWA_NOTIFICATIONS.md for setup and platform limits.

### Manual semester fines closing (ADR 056)

Only the active native CMS admin manually closes current fines through Student fines > Reset semester fines. The admin selects an academic year/semester and explicitly chooses to archive all charges (zero current balances) or archive paid/waived charges while carrying unpaid balances forward. No automatic reset runs. Password confirmation, reason, explicit RESET confirmation, fresh review, audit logging and duplicate-semester protection are required. Archived amounts/statuses/dates are retained as read-only relational history; all staff update paths reject archived records. Students view only their own current fines and previous-semester history. Academic/editorial ownership and grade privacy remain unchanged.

### Application security hardening (2026-11-02, ADR 069)

Authentication binds sessions to password hashes and validates stale sessions, retaining the current browser after a password change. Public avatars use validated raster content, restricted extensions/dimensions, byte-derived random filenames and throttling; web-server rules deny executable upload paths. Dynamic responses/errors carry baseline security headers and private authentication/portal data is no-store/noindex. Production defaults include encrypted sessions and Secure cookies, with HSTS for HTTPS production responses. CSP preserves native same-origin CMS preview and local Vite; a stricter script allowlist is a separate compatibility rollout. See docs/SECURITY.md. Existing roles, approval requirements, grade privacy and Laravel/Statamic ownership remain unchanged.

### Public Information Technology Society officers (2026-11-05, ADR 070)

The public /its-officers page includes a responsive portrait-card ITS directory, linked from desktop and mobile navigation managed through native CMS > Website content > ITS officers. Public rows expose only photo, name, year, section and position. The CMS admin can add/remove/reorder up to 100 officers, replace photos, change the heading and hide the page and its automatic navigation link. Ten clearly marked sample officers and silhouette images initialize missing content without replacing owner edits. Records remain native Statamic editorial globals, independent of academic student identities and private grades.

### Supplied ITS portrait roster (2026-11-12)

The owner-supplied ITS posters supply public names/positions and cleaned editorial portraits. Original files are preserved; poster overlay text and detached branding are removed from separate image assets while keeping the people and campus/light effects. Year/section remains blank unless supplied explicitly. Native CMS editing and role boundaries remain unchanged. Deployment may install media through website initialization; replacing a current roster requires the deliberate backed-up ccs:import-its-officers --replace operation. Academic student data never becomes the source of these profiles.

## Compact ITS officer presentation (2026-11-12)

The owner requested fitting the supplied roster on screen. The officers page presents smaller cards in a compact grid, with leadership first and CMS order retained within position groups. Laptop/wide desktop layouts use five/six columns, and mobile uses two columns with normal scrolling. Complete portraits and editable names/positions/class details stay visible; CMS roster size remains dynamic. This replaces the previous tall visual tree only.

Owner clarification (2026-11-12): preserve the original centered ITS leadership tree and portrait-above-text card format. Compact dimensions and responsive tier wrapping reduce its height. This supersedes the single flat grid in the preceding presentation update; native CMS fields and dynamic officer counts remain unchanged.

Owner refinement (2026-11-12): laptop/desktop ITS cards and portraits are larger from 1024px, retaining the leadership tree and normal vertical page scrolling. Mobile/tablet sizing below that breakpoint stays unchanged. This supersedes fitting every officer within a single laptop viewport.

## Research and Extension page (2026-11-12)

Owner-approved public /research-extension and /research-extension/{slug} pages show CMS-authored research and extension activities. Native CMS admin manages the dedicated collection, type, photos, report, optional activity date/venue and draft/publication/archive state. Search and pagination reuse the public editorial contract. The supplied Project KUL-AI entry initializes once without guessing activity details or overwriting future CMS edits. Existing roles, academic privacy and editorial separation remain unchanged.


### Treasurer fine filters and movement evidence (2026-11-17)

Society treasurers can filter fine records by year level and exact section in addition to search/status, including previous-semester records. Both treasurer roles have read-only, paginated fine movement history showing actor, timestamp and recorded before/after values for creation, edits, settlements, waivers, reopening and new semester archiving. Homeroom reads remain restricted server-side to their current assigned year/exact section, including both sides of student reassignment; general administrative audit logs remain inaccessible. Existing limited audit metadata is labeled as legacy rather than reconstructed. Writes and their evidence commit transactionally in Laravel relational storage. CMS ownership, student data privacy and CMS-only reset authority remain unchanged.


Treasurer presentation refinement (2026-11-17): fine movement history has its own /fines/history page and navigation item. Use a searchable, paginated table with fine/audit identifiers, Manila timestamps, students, movements, before/after details and actors; support exact fine-number and movement-type filters within FineAccess. Current fine rows link directly to their own movement history. Preserve legacy activity URLs and the fixed homeroom scope. Treasury summaries and record forms keep their existing relational services; desktop and mobile styling follows the approved CCS palette.


Student dashboard fines (2026-11-17): the dashboard displays up to five current fine/violation records belonging only to the authenticated student, with unpaid entries first. Show violation, amount, status, issued date and a link to the full own-fines list. Keep current totals complete regardless of preview size or college-content search. Other students' fines, private staff notes and audit actors must never enter dashboard props. Existing own-fines/previous-semester pages and all grade-privacy/CMS boundaries remain authoritative.

## Approved payment reporting update (2026-11-17)

The owner requested a current-semester student payment overview in the native CMS fine utility and existing society/super-admin fine workspaces, with overall counts, names, paid/unpaid filtering and a year/section breakdown. Report each student once: any current unpaid fine means unpaid (including mixed paid/unpaid records); paid in full requires at least one paid fine and no unpaid fines; waived-only and no-current-fines remain separate. Archived fines do not affect current payment status. Existing financial writes, audit logs and semester resets remain unchanged.

All reporting must use the existing FineAccess authorization boundary. Society/admin/super_admin retain their authorized scope; homeroom sees its exact assigned year and section automatically, with unpaid students first and no payment/class filters on the current overview. Tables remain paginated, section charts use scoped aggregate totals rather than the current page, and simulations must use isolated synthetic test data rather than application or production ledgers.

## Approved CSV reporting update (2026-11-17)

The owner authorized CSV downloads from fines staff accounts. Student-payment exports must match the current payment roster filters across all pages, and fine-record exports must match current or archived fine-record filters. Keep the existing server-owned FineAccess scope for every export, including an exact assigned homeroom class. Native CMS admin and super-admin fine views may use the same exports under their existing access rules. Exports must preserve current student privacy, semester boundaries and ledger/audit behavior; exporting does not change fines or mark payments. Stream large result sets in bounded chunks and produce properly escaped UTF-8 CSV with spreadsheet formula protection.

## Owner-supplied campus background and dean copy (2026-11-17)

The owner supplied Two Campus Emblems on the Green Lawn.png and requested that photograph behind the homepage hero, Faculty and About, with only a slight blur. Preserve the original identity/campus.webp asset; the new photograph is an additional approved asset. Use the existing CMS campus_image field across those pages, retain CMS replacement controls, and apply blur in CSS without altering the source image. The owner requested replacement of placeholder dean copy with a substantive welcome message; keep the resulting editorial draft editable in the Site globals for dean review. These changes do not alter academic data or role permissions.

Faculty listings use 12 profiles per page so the approved eleven-person faculty hierarchy fits together; other public collections retain their existing nine-item pagination. Publication, audience, expiry and archive filtering continue to apply.

## Replacement campus photograph (2026-11-17)

The owner replaced the prior two-emblem campus background with Aerial View of a Tropical Campus.png. The active CMS campus_image is now identity/ccs-campus-aerial.png. Use that shared setting for public/auth campus backgrounds, homepage statistics and student overview backgrounds. Preserve existing readability treatments, centered framing and previously supplied source assets; the replacement does not authorize academic or account changes.
