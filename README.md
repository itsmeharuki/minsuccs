# MinSU CCS

College of Computer Studies departmental website and student portal foundation. Laravel 13 · PHP 8.3+ · MySQL 8+ · Inertia 2 · React 19 · TypeScript · Tailwind 4 · shadcn/ui · Vite. Application files are directly in this repository root.

Read [the master specification](docs/CCS_WEBSITE_MASTER_SPEC.md), [decisions](docs/DECISIONS.md), and [implementation plan](docs/IMPLEMENTATION_PLAN.md) before extending the application.

## Run locally

Dependencies and the local MySQL schema were installed during initial implementation. From this folder:

```powershell
php artisan serve
```

Open http://127.0.0.1:8000. The existing production asset build serves without Vite. For ongoing frontend work, use `composer run dev` (Laravel + Vite).

For a new checkout:

```powershell
composer install
Copy-Item .env.example .env
# Set the approved MySQL database/user/password in .env; create an empty database.
php artisan key:generate
php artisan migrate
npm ci
npm run build
php artisan serve
```

Do not overwrite an existing `.env` or run destructive database reset commands. Use least-privilege database credentials for deployment. Local setup currently connects to the machine's existing MySQL service; `.env` is ignored.

## Accounts

No default passwords or public registration. Provision an approved admin or student interactively:

```powershell
php artisan ccs:create-account
```

Then sign in at `/login`. Password input is hidden. Student number is required for student accounts. Only `admin` and `student` roles exist.

## Included

- Public homepage and informational/list/detail routes; owner-supplied campus image used in homepage, about visual and login.
- Responsive separate admin/student portal layouts; session authentication, logout, password update, role gates.
- Editorial creation/editing/archive, plain-text body, validation, audience, scheduled release/expiry, search/pagination, transactional audits.
- Student dashboard/profile and read-only own released grades; student-only announcements.
- Admin overview, read-only student directory and audit log.
- Application-owned content reader contracts and immutable PageData/AnnouncementData/NewsData/EventData DTOs; replaceable database adapter. Statamic is deferred and **not installed**.

The supplied image was copied byte-for-byte from `background.jpg` to `public/assets/images/campus-background.jpg`. The original remains in place. No official seal, program offerings, faculty records, contacts, or real grades were invented.

## Images

Resized hero/logo derivatives are committed under `public/assets/images/optimized`. Regenerate them after replacing a supplied image with `npm run images`. Originals stay untouched.

## Verification

```powershell
php artisan test
npm run build
npm run test:browser
php vendor/bin/pint --test
```

PHPUnit defaults to in-memory SQLite. Browser tests use only `storage/framework/testing/browser-testing.sqlite`, generate an ephemeral synthetic password, and start an isolated server on port 8017 with `--no-reload` so Laravel preserves test environment overrides. Browser tests do not populate the app database. Screenshots are saved in `docs/screenshots`. For MySQL regression tests, use a separate empty test database; never target `minsuccs` with database-refresh tests.

## Remaining milestones

The complete master spec is not yet fully implemented. Grade entry/import/preview/commit/publish/correction; roster/catalog CRUD; media uploads/photo albums; password recovery/mail/verification; approved institutional content; production hardening/backup/restore/UAT remain in the [implementation plan](docs/IMPLEMENTATION_PLAN.md). Confirm grading, identity, hosting and institutional authority before real academic use. Statamic activation requires its own explicit approval.
