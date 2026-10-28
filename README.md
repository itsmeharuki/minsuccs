# MinSU CCS

Department website and student portal for the College of Computer Studies. Laravel 13, Statamic 6 Core, Inertia 2, React and TypeScript run in one application. Docker development uses SQLite; the existing native/shared-hosting setup supports MySQL.

## Docker setup — recommended for team development

Install Docker first using the [Windows/WSL and Kali installation guide](docs/DOCKER.md). It includes official installation links, Linux permissions, collaboration, backups and troubleshooting. PHP, Composer, Node, Laravel and Statamic dependencies are installed inside the image from the committed lock files.

- **Windows:** install/update WSL 2, install current [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/), then enable your Ubuntu/Kali distribution under WSL Integration. Use Linux containers.
- **Kali:** use Docker Engine and its Compose plugin. The [Kali installation commands](docs/DOCKER.md#kali-linux-native-docker-engine) use Docker's Debian stable repository. Kali inside WSL can use either Desktop integration or native Engine; choose one.

From this repository root, make your private Docker environment once:

```powershell
# Windows PowerShell
Copy-Item .env.docker.example .env.docker
```

```bash
# WSL / Kali / Linux
cp .env.docker.example .env.docker
# Set DOCKER_UID / DOCKER_GID to id -u / id -g in that file.
```

Then run the same commands on either platform:

```bash
docker compose --env-file .env.docker up -d --build
docker compose --env-file .env.docker ps
docker compose --env-file .env.docker exec --user www-data app php docker/credentials.php
docker compose --env-file .env.docker exec --user www-data app php artisan ccs:check
```

Open **http://127.0.0.1:8080/login**. Fresh Docker startup applies all migrations and seeds only these accounts, with generated private passwords:

| Account | Email | Page |
| --- | --- | --- |
| CMS admin | `admin@minsuccs.test` | `/cp` |
| Fines staff | `fines@minsuccs.test` | `/fines` |
| Super admin | `superadmin@minsuccs.test` | `/super-admin/dashboard` |

Use the credentials command above to see initial passwords. They are separate from existing MySQL credentials. No students, fines or grades are seeded. SQLite, uploads and the app key survive container recreation in named volumes. CMS content/blueprint edits appear in the checkout. The original `.env` and MySQL database remain separate.

For collaboration, clone the repo, use your own `.env.docker` and database, work on a feature branch and share reviewed code/lock files through a pull request. After pulling changes or editing PHP/React, run `docker compose --env-file .env.docker up -d --build`. This setup serves built assets; it does not run Vite hot reload. Do not commit database files, environment secrets or backup archives. Full commands: [team workflow and moving PCs](docs/DOCKER.md#daily-development-and-collaboration).

Stop with `docker compose --env-file .env.docker down`; this preserves data. **Do not add `-v`** unless intentionally deleting the Docker database, key and uploads.

## Run the existing native MySQL project

Start MySQL, then open PowerShell:

```powershell
Set-Location "C:\Users\escar\Music\minsuccs"
php artisan serve --host=127.0.0.1 --port=8000
```

Keep the terminal open. Press `Ctrl+C` to stop the server.

| Open | Address |
| --- | --- |
| Public website | http://127.0.0.1:8000 |
| Student registration | http://127.0.0.1:8000/register |
| Sign in | http://127.0.0.1:8000/login |
| Admin CMS | http://127.0.0.1:8000/cp |
| Super admin — Laravel | http://127.0.0.1:8000/super-admin/dashboard |
| Fines staff — Laravel | http://127.0.0.1:8000/fines |
| Student dashboard | http://127.0.0.1:8000/student/dashboard |

Use the built assets for normal local use; Vite does not need to run. If dependencies or assets are missing, complete the installation below.

## Native installation without Docker

### 1. Requirements

- PHP 8.4.1+ to satisfy the current dependency lock.
- Composer 2.
- Node.js 20.19+ in the 20.x line, or 22.12+; npm.
- MySQL 8 or newer, running locally or on an accessible database server.
- PHP `pdo_mysql`; `pdo_sqlite` for the default automated tests. Composer checks the other required PHP extensions.

Run all commands from the repository root. Application files belong directly here, without another project subfolder.

### 2. Configure the environment

```powershell
Set-Location "C:\Users\escar\Music\minsuccs"
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

Create an empty database named `minsuccs` using MySQL Workbench or your MySQL client:

```sql
CREATE DATABASE minsuccs CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Edit `.env` using your own MySQL account credentials:

```dotenv
APP_ENV=local
APP_DEBUG=true
APP_URL=http://127.0.0.1:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=minsuccs
DB_USERNAME=your_mysql_user
DB_PASSWORD="your_mysql_password"

CCS_CONTENT_DRIVER=statamic
STATAMIC_PRO_ENABLED=false
```

This project uses Statamic Core with exactly one CMS admin. Super admin and fines staff use Laravel. Keep Pro disabled for this setup; see [CMS operations](docs/STATAMIC_MIGRATION.md).

Keep an existing `.env` and application key when continuing an installed project. Do not commit credentials.

### 3. Install dependencies and initialize the database

```powershell
composer install
composer check-platform-reqs
php artisan key:generate
php artisan migrate
php artisan ccs:check
php artisan storage:link
npm ci
npm run build
```

Generate the key only for a fresh `.env` with an empty `APP_KEY`. The Composer installation also publishes Statamic's prebuilt control-panel assets into `public/vendor/statamic`.

### 4. Seed the three staff roles

Set your own staff credentials in private `.env` (no default credentials):

```dotenv
CCS_CMS_ADMIN_EMAIL="your-cms-email@example.edu.ph"
CCS_CMS_ADMIN_PASSWORD="your-strong-password"
CCS_SUPER_ADMIN_EMAIL="your-super-admin-email@example.edu.ph"
CCS_SUPER_ADMIN_PASSWORD="a-different-strong-password"
CCS_FINES_EMAIL="your-fines-email@example.edu.ph"
CCS_FINES_PASSWORD="another-strong-password"
STATAMIC_PRO_ENABLED=false
```

```powershell
php artisan config:clear
php artisan ccs:check
php artisan db:seed --class=StaffAccountSeeder
```

The seeder is idempotent and never resets an existing password. Only one `admin` account is allowed, including inactive accounts. Remove bootstrap passwords from `.env` after seeding and clear/rebuild configuration cache. See [administration setup](docs/ADMINISTRATION.md).

Trusted operators can alternatively provision an account interactively:

```powershell
php artisan ccs:create-account
```

Select **admin** for the single CMS account, **super_admin** for Laravel administration, **fines** for fines-only staff, or **student** for a trusted student account. Super admins and fines staff cannot enter the CMS.

Passwords require at least 12 characters, uppercase and lowercase letters, and a number. Password input is hidden. There are no default credentials. Students can register at `/register` after email delivery is configured.

To create an approved student account, run the same command, select `student`, and enter the institution-issued student number when prompted.

### 5. Start the application

```powershell
php artisan serve --host=127.0.0.1 --port=8000
```

Open http://127.0.0.1:8000/login. An admin enters `/cp/utilities/college-overview`; a super admin enters `/super-admin/dashboard`.

## Open and use the CMS

Go to http://127.0.0.1:8000/cp. If signed out, the application sends you to `/login`. Only the single active **admin** can enter Statamic Core. **super_admin** uses http://127.0.0.1:8000/super-admin/dashboard; students and super admins are denied CMS access. Use **User Menu → Log out** when finished.

The CMS is part of this project, not statamic.com. Old `/admin/*` links redirect to the signed-in staff member's own administration area.

### Choose a collection

Open **Collections**, then select the content you want to manage:

| Collection | Appears on |
| --- | --- |
| Pages | `/about`, `/contact`, `/privacy`, `/accessibility` |
| Programs | `/programs` and `/programs/{slug}`; homepage program list |
| Faculty | `/faculty` and `/faculty/{slug}` |
| Announcements | `/announcements`; matching student announcements; homepage public updates |
| News | `/news` and `/news/{slug}`; homepage news |
| Events | `/events` and `/events/{slug}`; student events; upcoming homepage events |
| Gallery | `/gallery` and `/gallery/{slug}`; currently text entries |

For Pages, use the exact slug `about`, `contact`, `privacy` or `accessibility` to update the corresponding page. An arbitrary new Pages slug does not create a new public route. Page layouts and navigation remain in the frontend code.

### Configure About CCS, Programs, Faculty and News

Use **Collections → Public pages** for section introductions, then publish the entry:

| Page slug | Editable content |
| --- | --- |
| `about` | Title and summary on the homepage; title, summary and body on `/about` |
| `programs` | Homepage section title/summary; title, summary and body on `/programs` |
| `faculty` | Title, summary and body on `/faculty` |
| `news` | Homepage News & updates title/summary; title, summary and body on `/news` |

Individual program, faculty and news entries are managed in their matching **Programs**, **Faculty** and **News** collections. Draft, scheduled, expired and archived content stays hidden according to the normal publication rules. No frontend code changes are needed to update these texts.

### Create, edit and publish

1. Open a collection and choose **Create Entry**.
2. Fill in **Title**, **Short summary** and **Body**. Summary and body use plain text; do not enter HTML.
3. Check the **Slug**. Use a unique lowercase slug such as `orientation-schedule`. On mobile, open the **Sidebar** tab to find it. Changing a published slug changes its detail URL.
4. For events, enter **Starts at**, optional **Ends at**, and **Venue**. End time must follow start time.
5. Choose **Save Draft** to keep the entry hidden.
6. To publish, open the entry, turn on **Published**, and choose **Save & Publish**.
7. Open the matching public URL to check the result. Student-only announcements should be checked from a student account.

To edit an existing entry, open it from its collection, make your changes and save. To unpublish it, turn off **Published** and choose **Save & Unpublish**. The entry remains in the CMS but disappears from the public/student readers.

### Schedule, expire and archive

Open the entry's **Publication** tab:

| Field | Behavior |
| --- | --- |
| Release date and time | Set a future time, enable Published, and save to schedule release. Leaving it blank when publishing uses the current time. |
| Expiry date | Optional; hides the entry at that time. Must follow the release time. |
| Archived | Hides the entry from public and student readers while retaining it in the CMS. Turn it off and save to restore visibility if other publication conditions are met. |
| Audience (announcements only) | Public, Students only, or Public and students. Student readers include all three; public readers exclude Students only. |

Application timezone is **Asia/Manila**. Check the timezone displayed by the CMS date picker when entering times. Scheduled visibility is checked on each read; this workflow does not require a queue worker or cron job.

To remove an entry permanently, use its **Delete** action and confirm. Use unpublish or archive when you want to retain it.

### Admin tools

Open **Utilities** in the CMS navigation:

| Tool | Use |
| --- | --- |
| College overview | Content counts, student count and recently updated entries |
| Student directory | Search student records by name or student number; read-only |
| Student approvals | Review email-verified pending registrations; approve or reject with a reason |
| Staff accounts (Laravel) | Super admin only: create fines/super-admin staff and the one CMS admin |
| Audit log | Super admin only: review administrative/editorial changes; read-only |
| Account settings | Change your administrator password using your current password |

Student accounts, enrollments, grades and audit records remain in the relational database (SQLite in Docker, MySQL in native hosting). Never enter private student records or grades into collection fields or public assets.

The current release includes a read-only own-grade student portal. Grade entry/import/correction, roster editing, gallery album uploads and password recovery is not implemented. Other native Statamic menus do not automatically connect those features to the public site.

## Student registration and approval

Students open `/register`, enter their ID, name, email, year/section and password, then select **Sign up**. The OTP form opens after the request succeeds. Year choices are First year through Fourth year. Email verification does **not** sign them in. The verified registration waits in **CMS → Utilities → Student approvals**. An admin or super admin checks the details and approves or rejects it. Only approved, active students can sign in. A rejection requires a reason; pending/rejected registrations remain blocked even if an active flag is changed elsewhere.

The single CMS **admin** manages editorial content, student approvals and fines. **super_admin** uses Laravel for the directory, approvals, fines, audit log, staff accounts and own settings. **fines** staff use `/fines` for student fine entry and updates, with no CMS, grades or approval access. Their entries are shared with admin/super admin and the owning student. Staff creation is under **Laravel → Staff accounts**, with one CMS account enforced. See [role separation and future CMS removal](docs/ADMINISTRATION.md).

### Configure OTP email

The default `MAIL_MAILER=log` does not send email; registration will show an unavailable message until a real mail transport is configured. In your private `.env`, set your provider's details:

```dotenv
MAIL_MAILER=smtp
MAIL_SCHEME=smtp
MAIL_HOST=your_smtp_host
MAIL_PORT=587
MAIL_USERNAME=your_sender_account
MAIL_PASSWORD="your_app_password_or_smtp_password"
MAIL_FROM_ADDRESS="your_approved_sender_address"
MAIL_FROM_NAME="MinSU CCS"
```

Use your provider's required settings. For port 465, use `MAIL_SCHEME=smtps`. Keep credentials in `.env`; never paste them into project docs. Then run `php artisan config:clear` and restart the server. OTP emails are sent synchronously, so no queue worker is needed. Live delivery/spam-folder acceptance must be checked with the configured provider.

Run `php artisan migrate` when updating an existing checkout. See [registration operations and access rules](docs/REGISTRATION.md) for limits, cleanup and testing. Do not regenerate an existing application key; unverified drafts use encrypted storage.

## Frontend development

For automatic reload while editing React/CSS:

```powershell
composer run dev
```

This starts Laravel and Vite together. Stop a separately running server on port 8000 first. Open the Laravel address, http://127.0.0.1:8000, to use the application.

After frontend changes, run `npm run build` before using the application without Vite. To regenerate optimized images after changing supplied source assets, run `npm run images`, then rebuild. Preserve the supplied original campus photo and logos.

## Troubleshooting

| Problem | Check / command |
| --- | --- |
| Database connection error | Start MySQL; check database name, host, port and credentials in `.env`; run `php artisan config:clear` after environment changes. |
| Missing table / SQLSTATE 42S02 | Run `php artisan migrate` for the configured application database, then `php artisan ccs:check`. Apply every pending migration, not just the newest file. Never use `migrate:fresh` to repair an existing installation. |
| Missing application key | For a fresh installation with an empty APP_KEY, run `php artisan key:generate`. |
| Missing tables | Run `php artisan migrate` against the configured application database. |
| Missing frontend assets / Vite manifest | Run `npm ci`, then `npm run build`. |
| CMS has missing CSS or JavaScript | Run `php artisan statamic:install --no-cache-clear` to republish its assets. |
| Changes to `.env` do not apply | Run `php artisan config:clear`, then restart the local server. |
| Saved content is not visible | Check Published, release time, expiry, Archived, Audience and slug. If content files were changed outside the CMS, run `php artisan statamic:stache:clear`. |
| CMS access is denied | Only the single active admin can enter `/cp`. Seed approved credentials as described above. Super admins use `/super-admin/dashboard`; students cannot enter either staff area. |
| Session expired / 419 | Reload the login page and sign in again. Use the same host consistently (`127.0.0.1` in these instructions). |
| Port 8000 is already in use | Stop the existing server or use `php artisan serve --host=127.0.0.1 --port=8001` and open port 8001 instead. |

Keep an existing database and authored content. Normal installation uses `migrate`, not `migrate:fresh`.

## Tests

For Docker, use the isolated test commands in [Docker testing](docs/DOCKER.md#tests-and-first-run-verification). The following commands are for a native installation:

```powershell
php vendor/phpunit/phpunit/phpunit
npm run build
npx playwright install chromium
npx playwright test --workers=1
php vendor/bin/pint --test
```

PHP tests use isolated SQLite/CMS files. Browser tests start a separate server on port 8017, with synthetic accounts and isolated content under `storage/framework/testing`; they do not seed the application database.

For the same backend suite on a temporary MySQL database:

```powershell
php tests/run-mysql.php
```

This requires local database creation privileges and uncached configuration. The runner removes only its own temporary database. See [test coverage and results](docs/MODULE_TEST_REPORT.md).

## Content storage and deployment

Editorial entries are files under `content/collections`; collection blueprints are under `resources/blueprints/collections`. Back up authored content together with the application database, application key and approved assets. Docker backup instructions are in [DOCKER.md](docs/DOCKER.md#move-an-existing-docker-installation-to-another-pc). Deployments must preserve CMS changes and allow the application to write content/cache files. Do not replace live content with an empty checkout.

`ccs:import-statamic` is a one-time legacy editorial migration tool, not a daily startup command. See [migration, backup and rollback instructions](docs/STATAMIC_MIGRATION.md) if importing an existing editorial database.

Before production, configure the approved domain, HTTPS, `APP_ENV=production`, `APP_DEBUG=false`, secure sessions, database access, persistent storage, backups and the appropriate Statamic license. Deployment and institutional acceptance remain separate steps.

For Hostinger/Apache/LiteSpeed shared hosting, follow the [deployment audit and playbook](docs/SHARED_HOSTING_DEPLOYMENT.md). It includes production environment and server templates, document-root alternatives, permissions, cache/queue handling, verification and rollback. The current dependency lock requires PHP **8.4.1+**, including the web handler and cron binary.

## Project documentation

- [Master specification](docs/CCS_WEBSITE_MASTER_SPEC.md)
- [Docker installation, collaboration and backups](docs/DOCKER.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Decisions](docs/DECISIONS.md)
- [Implementation plan](docs/IMPLEMENTATION_PLAN.md)
- [Registration and approvals](docs/REGISTRATION.md)
- [CMS admin, Laravel super admin and future CMS removal](docs/ADMINISTRATION.md)
- [CMS migration and operations](docs/STATAMIC_MIGRATION.md)
- [Shared-hosting deployment](docs/SHARED_HOSTING_DEPLOYMENT.md)
- [Module test report](docs/MODULE_TEST_REPORT.md)
