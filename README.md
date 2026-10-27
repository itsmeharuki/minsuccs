# MinSU CCS

Department website and student portal for the College of Computer Studies. Built with Laravel 13, Statamic 6, Inertia 2, React, TypeScript and MySQL. The website and CMS run in the same application.

## Run the existing project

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
| Student dashboard | http://127.0.0.1:8000/student/dashboard |

Use the built assets for normal local use; Vite does not need to run. If dependencies or assets are missing, complete the installation below.

## Installation on a new machine

### 1. Requirements

- PHP 8.3 or newer; this project has been tested with PHP 8.4.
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
STATAMIC_PRO_ENABLED=true
```

`STATAMIC_PRO_ENABLED=true` enables local Pro evaluation for CMS operation. The example environment leaves this off by default. Production requires the appropriate Statamic license; see [CMS operations](docs/STATAMIC_MIGRATION.md).

Keep an existing `.env` and application key when continuing an installed project. Do not commit credentials.

### 3. Install dependencies and initialize the database

```powershell
composer install
composer check-platform-reqs
php artisan key:generate
php artisan migrate
npm ci
npm run build
```

Generate the key only for a fresh `.env` with an empty `APP_KEY`. The Composer installation also publishes Statamic's prebuilt control-panel assets into `public/vendor/statamic`.

### 4. Create the initial super admin account

```powershell
php artisan ccs:create-account
```

Enter your name and email, select **super_admin** at the Role prompt, and enter your password. The default role choice is `student`, so select `super_admin` deliberately for full CMS access.

Passwords require at least 12 characters, uppercase and lowercase letters, and a number. Password input is hidden. There are no default credentials. Students can register at `/register` after email delivery is configured.

To create an approved student account, run the same command, select `student`, and enter the institution-issued student number when prompted.

### 5. Start the application

```powershell
php artisan serve --host=127.0.0.1 --port=8000
```

Open http://127.0.0.1:8000/login and sign in with your admin account. You will enter the CMS at `/cp/utilities/college-overview`.

## Open and use the CMS

Go to http://127.0.0.1:8000/cp. If you are signed out, the application sends you to `/login`. Sign in with an active **admin** or **super_admin** account. Approved student accounts enter their dashboard and cannot access the CMS. Use **User Menu → Log out** when finished.

The CMS is part of this local project. You do not sign in at statamic.com to manage this application's content. Old `/admin/*` links redirect to `/cp`.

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
| Administrator accounts | Super admin only: create admin/super-admin accounts |
| Audit log | Super admin only: review administrative/editorial changes; read-only |
| Account settings | Change your administrator password using your current password |

Student accounts, enrollments, grades and audit records remain in MySQL. Never enter private student records or grades into collection fields or public assets.

The current release includes a read-only own-grade student portal. Grade entry/import/correction, roster editing, gallery album uploads and password recovery is not implemented. Other native Statamic menus do not automatically connect those features to the public site.

## Student registration and approval

Students open `/register`, enter their ID, name, email, year/section and password, then select **Sign up**. The OTP form opens after the request succeeds. Year choices are First year through Fourth year. Email verification does **not** sign them in. The verified registration waits in **CMS → Utilities → Student approvals**. An admin or super admin checks the details and approves or rejects it. Only approved, active students can sign in. A rejection requires a reason; pending/rejected registrations remain blocked even if an active flag is changed elsewhere.

CMS **admin** accounts manage content and student approvals. **super_admin** has the previous full CMS access, system settings, audit log and staff account creation. Existing full-access admin accounts are promoted by the migration. Use **Utilities → Administrator accounts** as a super admin to add staff. Do not use CMS groups/super toggles to assign application access; use the application account roles.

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
| Missing application key | For a fresh installation with an empty APP_KEY, run `php artisan key:generate`. |
| Missing tables | Run `php artisan migrate` against the configured application database. |
| Missing frontend assets / Vite manifest | Run `npm ci`, then `npm run build`. |
| CMS has missing CSS or JavaScript | Run `php artisan statamic:install --no-cache-clear` to republish its assets. |
| Changes to `.env` do not apply | Run `php artisan config:clear`, then restart the local server. |
| Saved content is not visible | Check Published, release time, expiry, Archived, Audience and slug. If content files were changed outside the CMS, run `php artisan statamic:stache:clear`. |
| CMS access is denied | Use an active admin or super-admin account. Create one with `php artisan ccs:create-account` if needed; a student account cannot open `/cp`. |
| Session expired / 419 | Reload the login page and sign in again. Use the same host consistently (`127.0.0.1` in these instructions). |
| Port 8000 is already in use | Stop the existing server or use `php artisan serve --host=127.0.0.1 --port=8001` and open port 8001 instead. |

Keep an existing database and authored content. Normal installation uses `migrate`, not `migrate:fresh`.

## Tests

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

Editorial entries are files under `content/collections`; collection blueprints are under `resources/blueprints/collections`. Back up authored content together with MySQL and approved assets. Deployments must preserve CMS changes and allow the application to write content/cache files. Do not replace live content with an empty checkout.

`ccs:import-statamic` is a one-time legacy editorial migration tool, not a daily startup command. See [migration, backup and rollback instructions](docs/STATAMIC_MIGRATION.md) if importing an existing editorial database.

Before production, configure the approved domain, HTTPS, `APP_ENV=production`, `APP_DEBUG=false`, secure sessions, database access, persistent storage, backups and the appropriate Statamic license. Deployment and institutional acceptance remain separate steps.

For Hostinger/Apache/LiteSpeed shared hosting, follow the [deployment audit and playbook](docs/SHARED_HOSTING_DEPLOYMENT.md). It includes production environment and server templates, document-root alternatives, permissions, cache/queue handling, verification and rollback. The current dependency lock requires PHP **8.4.1+**, including the web handler and cron binary.

## Project documentation

- [Master specification](docs/CCS_WEBSITE_MASTER_SPEC.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Decisions](docs/DECISIONS.md)
- [Implementation plan](docs/IMPLEMENTATION_PLAN.md)
- [Registration and approvals](docs/REGISTRATION.md)
- [CMS migration and operations](docs/STATAMIC_MIGRATION.md)
- [Shared-hosting deployment](docs/SHARED_HOSTING_DEPLOYMENT.md)
- [Module test report](docs/MODULE_TEST_REPORT.md)
