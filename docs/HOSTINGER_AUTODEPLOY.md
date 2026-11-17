# GitHub main → Hostinger deployment

Deployment target: SSH `u337314102@145.79.26.70:65002`. The supplied ED25519 fingerprint was verified live and is pinned in `deployment/hostinger_known_hosts`. PHP 8.4.27 is available at `/opt/alt/php84/usr/bin/php`; the account's default `php` currently runs 8.3 and must not be used for this application.

The workflow runs on every push to `main`, or manually from GitHub Actions on `main`. A local commit must be pushed before it can deploy. Migration files committed and pushed to `main` are applied using `migrate --force --isolated`; local database rows and local passwords are not synchronized to production.

Until `HOSTINGER_APP_ROOT` and `HOSTINGER_URL` are configured, the deployment job is skipped. After adding both variables and the SSH key secret, use **Actions → Deploy main to Hostinger → Run workflow → main** for the first run. Later pushes deploy automatically.

## Current setup status

- SSH access and the host fingerprint are verified.
- Server PHP 8.4, Composer, MySQL client, rsync, flock, gzip and PHP process/link functions were checked.
- The owner confirmed `https://cyan-lemur-579967.hostingersite.com`; its existing public directory was backed up privately before setup.
- Dedicated restricted SSH key authentication is verified. GitHub's encrypted `HOSTINGER_SSH_KEY` secret and `HOSTINGER_URL` variable are configured.
- HTTPS and domain-local web PHP 8.4.27 with the checked required extensions are verified. The minimal version probe was removed. The handler follows [Hostinger's documented method](https://www.hostinger.com/support/4047803-how-to-change-the-php-version-for-subfolders-or-subdomains-in-hostinger/).
- Private deployment directories exist at `/home/u337314102/domains/cyan-lemur-579967.hostingersite.com/ccs-deploy`.
- The owner authorized a public-only first launch. Production database setup, Gmail SMTP authentication and portal activation are complete. See the dated acceptance records below. The private production environment uses `CCS_PUBLIC_ONLY=true`, file sessions/cache and the existing Statamic content; no production SQLite or development accounts are created. Login, registration, staff/CMS routes and mutations return a temporary availability notice. Deployment can be activated for this mode; successful live acceptance is recorded separately.

## 1. Select the website and database

Confirm the exact domain or Hostinger temporary domain. The account hosts multiple unrelated sites; do not select one implicitly.

In hPanel, open **Websites → the target website → Databases → Management**, then create a dedicated database/user and retain its full prefixed name, password and hostname. Suggested suffixes are `minsuccs` and `ccsuser`; use the names hPanel actually creates. Do not reuse another site's database. See [Hostinger database management](https://www.hostinger.com/support/1864454-how-to-manage-mysql-databases-in-hostinger/).

Configure compatible **PHP 8.4** for the web runtime and a valid HTTPS certificate. Confirm whether the PHP change affects other sites before changing an account-wide setting. The SSH binary alone does not change web PHP. See [Hostinger PHP configuration](https://www.hostinger.com/support/1575755-how-to-change-the-php-version-of-your-hostinger-hosting-plan/).

The MySQL server version must be checked after connecting. The inspected client is MariaDB; client version does not establish the database server version or application compatibility.

## 2. Initialize private production configuration

Replace `YOUR_DOMAIN` only after confirming its target directory:

```text
/home/u337314102/domains/YOUR_DOMAIN/
  public_html/                     public files only
  ccs-deploy/
    shared/.env                    production key/database/mail configuration
    shared/content/                live CMS content and globals
    shared/resources/              writable CMS schemas
    shared/storage/                uploads, logs, caches and private application files
    incoming/                      uploaded build archives
    releases/                      versioned application code
    backups/                       private paired database/filesystem snapshots
    current                        active release symlink
    console.php                    production Artisan wrapper
```

Use `deployment/production.env.example` as the template for `ccs-deploy/shared/.env`. Set the actual HTTPS URL and production DB details, `APP_ENV=production`, `APP_DEBUG=false`, and a new installation-specific application key. Retain an existing key on an existing installation. Docker's development accounts/passwords must not be seeded into production. Configure SMTP before accepting student registrations.

SSH shell access alone does not supply hPanel database-creation privileges. Database creation requires the panel or an authorized Hostinger API credential; production database setup cannot be completed from the SSH IP/user alone.

## 3. Connect the dedicated deployment key

The public key is [deployment/hostinger_deploy_key.pub](deployment/hostinger_deploy_key.pub). Its private counterpart was generated at `C:\Users\escar\.ssh\minsuccs_hostinger_deploy`, outside this repository. Do not commit the private key or reuse the personal SSH identity for CI.

The public key is installed in the account's `~/.ssh/authorized_keys`, with a `restrict` option to disable forwarding/PTY features. Existing authorized keys are preserved and were backed up privately. Dedicated-key authentication was verified.

In GitHub **Settings → Secrets and variables → Actions**, add:

| Type     | Name                 | Value                                             |
| -------- | -------------------- | ------------------------------------------------- |
| Secret   | `HOSTINGER_SSH_KEY`  | Contents of the dedicated private key             |
| Variable | `HOSTINGER_APP_ROOT` | `/home/u337314102/domains/YOUR_DOMAIN/ccs-deploy` |
| Variable | `HOSTINGER_URL`      | `https://YOUR_DOMAIN`, without a trailing slash   |

No GitHub repository key is needed on Hostinger: Actions checks out the repository and uploads the built artifact over SSH. Production DB/mail credentials stay in the server's private `.env`. [GitHub Actions secrets instructions](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets).

## 4. Deployment behavior

1. Check out the exact main commit; install locked dependencies; run isolated backend tests and build frontend assets.
2. Create a credential-free production artifact with matching native Statamic assets.
3. Verify SSH host identity and the uploaded archive checksum; acquire a server deployment lock.
4. Enter maintenance and create paired MySQL/editorial/storage and public-root backups.
5. Preserve live content/uploads; apply non-conflicting CMS schema updates. Conflicting code/server schema edits stop deployment for a deliberate merge.
6. Apply pending migrations, verify schema, initialize only missing website assets/content and rebuild caches.
7. Switch the active code release, reopen and check HTTPS/public pages/assets and blocked private paths. Failures retain maintenance; no automatic database rollback or database reset runs.

Local migration execution alone is not a deployment trigger. Use:

```sh
git add database/migrations app resources
git commit -m "Describe the application change"
git push origin main
```

Review pending migrations before pushing: a committed migration's `up()` method can change or delete data. An already applied migration is not rerun when edited; add a new migration for subsequent schema changes. This pipeline does not copy a local database over production.

## Operations

### SSH reset during archive upload

`kex_exchange_identification: read: Connection reset by peer` and `scp: Connection closed` mean that the SSH transport closed before the operation completed. The message alone does not establish why the server or network closed it. Retain the pinned host key; do not disable identity verification or replace the deployment key solely because of this error.

The transfer step reuses one SSH connection when available, applies a 20-second connection timeout and sends keepalives. Repeatable directory preparation and SCP uploads retry exit 255 up to four attempts with 10/20/30-second delays; other exit codes stop immediately. Uploads replace only the incoming artifact/script, and deployment still verifies the archive checksum before activation. The final remote deployment command is invoked once, so a dropped connection cannot silently replay migrations or production activation. If that final command disconnects, inspect the active release and server deployment state before rerunning.

The retry changes take effect only in a workflow run using the updated commit. Rerunning an older failed run uses its original workflow and does not pick up the repair. Push the reviewed fix to main and start a new run, or use Run workflow on the updated main.

### Brevo SMTP and school email registration (2026-11-02)

Production mail credentials belong in `ccs-deploy/shared/.env`, not local `.env.docker`, the public directory, or the GitHub release. Preserve the existing application key and database settings. Back up the private environment before changing only the mail values:

```dotenv
MAIL_MAILER=smtp
MAIL_SCHEME=smtp
MAIL_HOST=smtp-relay.brevo.com
MAIL_PORT=587
MAIL_USERNAME="YOUR_BREVO_SMTP_LOGIN"
MAIL_PASSWORD="YOUR_NEW_BREVO_SMTP_KEY"
MAIL_FROM_ADDRESS="YOUR_VERIFIED_SENDER_EMAIL"
MAIL_FROM_NAME="MinSU CCS"
```

Use the SMTP key rather than an API key; replace any exposed key privately. Remove an old `MAIL_URL` if present, since it can override individual SMTP settings. The verified sender is separate from the student address restriction and need not use the school domain. Authenticate a domain you control before adopting a sender on that domain.

After editing the production environment, refresh configuration with the installed PHP 8.4 wrapper from the `ccs-deploy` directory:

```sh
/opt/alt/php84/usr/bin/php console.php config:clear
/opt/alt/php84/usr/bin/php console.php config:cache
```

Push the reviewed application changes to `main` to build and deploy the new registration UI and backend rules. The existing pipeline preserves `shared/.env` and refreshes caches; committing local credentials will not configure production. Existing production Gmail SMTP remains in use until an operator explicitly switches the private environment to Brevo. No production Brevo delivery has been verified by this change.

Acceptance: Gmail and lookalike domains show a red email field/instruction and disable Sign up; an exact `@minsu.edu.ph` address clears the warning. The server independently rejects other domains before sending OTP. Legacy unverified drafts with other domains cannot resend or complete verification and must restart with a school address. Existing accounts and staff sign-in remain valid. Verify actual inbox delivery using an authorized school mailbox, then confirm that verification leaves the student pending administrator approval. SMTP acceptance alone does not confirm inbox receipt.

Use the wrapper rather than the release's bare Artisan entry point, so CLI and HTTP agree on `public_path()`:

```sh
cd /home/u337314102/domains/YOUR_DOMAIN/ccs-deploy
/opt/alt/php84/usr/bin/php console.php ccs:check
/opt/alt/php84/usr/bin/php console.php migrate:status
```

Configure the Hostinger scheduler with the same PHP binary and wrapper:

```cron
* * * * * cd /home/u337314102/domains/YOUR_DOMAIN/ccs-deploy && /usr/bin/flock -n scheduler.lock /opt/alt/php84/usr/bin/php console.php schedule:run >> shared/storage/logs/scheduler-cron.log 2>&1
```

Keep initial queue mode `sync`. Database backups, keys, CMS data and uploads are private. After successful live checks, older inactive code releases are compacted into private release-archives/*.tar.gz. Active and immediately previous releases stay extracted. Compaction shares the deployment lock and verifies archive contents before removing inactive directories, without following shared-data symlinks. Newer failed releases remain for review. Database/filesystem backups and incoming artifacts remain preserved; their disk retention remains manual. Code rollback does not automatically undo migrations. Use [the shared-hosting runbook](SHARED_HOSTING_DEPLOYMENT.md) for recovery and production acceptance.

To preview compaction, run the helper from a reviewed checkout:

```sh
bash deploy/hostinger/compact-releases.sh /home/u337314102/domains/YOUR_DOMAIN/ccs-deploy --dry-run
```

Use `--apply` after reviewing the preview. To recover archived code, extract its private archive under `releases` before a reviewed rollback. Preserve the matching database/editorial restore point. The helper never changes the active symlink, database, content, uploads, sessions or caches.

## Public-only first launch

`CCS_PUBLIC_ONLY=true` permits only read-only public page requests before session/auth middleware. Configure `SESSION_DRIVER=file`, `CACHE_STORE=file` and `CCS_CONTENT_DRIVER=statamic`. Database-backed portal operations remain unavailable. Before database provisioning, public deployment takes filesystem/editorial backups and skips database commands. Once production MySQL credentials exist, every deployment backs up the database, applies pending migrations and checks schema even while the public-only portal restriction remains enabled. Do not schedule portal jobs in this mode.

To activate the portal later, provision the dedicated production MySQL database/user and working SMTP, configure the private environment, set `CCS_PUBLIC_ONLY=false` and deploy again. The standard MySQL backup, migrations and readiness checks then run before activation. Never import development users/passwords or reuse a development application key.

## Live acceptance (2026-10-29)

The public website is live at https://cyan-lemur-579967.hostingersite.com. HTTPS checks passed for the homepage, all public sections, health endpoint, built manifest and supplied models image. Login, registration and protected portal/CMS routes correctly return the temporary 503 availability notice. Private environment/Git/Composer paths return 403. Chromium checks at 1440px and 390px found the actual college homepage, loaded models image, no broken images, no horizontal overflow and no JavaScript errors.

Hostinger serves static files with a separate permission boundary: public directories/files use 755/644. Only the ancestors leading to approved public media allow traversal (711); configuration, incoming artifacts, backups and private storage retain restrictive permissions. Private directories must never be made recursively world-readable. The deployment script applies these permissions on every release.

Production sets `CCS_CONTENT_PATH` and `CCS_GLOBALS_PATH` to the persistent shared content directories. Stache clearing and warming run in separate CLI processes so old release paths and in-memory collection objects cannot survive the reset.

## Production database acceptance (2026-10-29)

The owner-created dedicated database and user are both `u337314102_minsuccs`. Production connects locally using the MySQL driver at `127.0.0.1:3306`. The verified Hostinger server is MariaDB 11.8.9, compatible with the application's applied MySQL migrations. Credentials are stored only in the private server environment; the existing application key is preserved.

The initial database contained zero tables. A private SQL backup and paired configuration/editorial snapshot were taken before applying all ten migrations. `ccs:check` passed and `migrate:status` reports every migration applied. No development accounts or local records were imported. The database is ready; `CCS_PUBLIC_ONLY=true` remains active while SMTP/portal setup is pending. Automatic deployments now apply database backups/migrations/schema checks whenever production MySQL credentials are configured, independently of portal availability.

## Owner-authorized administrator bootstrap (2026-10-30)

At the owner's explicit request, `admin@minsuccs.test` now exists as the single active, verified production CMS admin with the password from the private development configuration. Creation used the standard staff provisioning service with a pre-change SQL backup and audit entry. No other development accounts or records were imported, and no password was added to this deployment document. The identity is a login identifier; it is not the SMTP sender mailbox. This bootstrap record preceded SMTP activation; portal access is now enabled as recorded below.

## Production SMTP and portal activation (2026-10-30)

Gmail SMTP is configured only in the private production environment using `smtp.gmail.com:587`, STARTTLS and the owner-provided App Password. Authentication with required TLS succeeded. The production Laravel mailer submitted one clearly identified setup email to the owner's sender address and Gmail accepted it; inbox receipt has not been independently confirmed. No SMTP credential is stored in Git.

`CCS_PUBLIC_ONLY=false` now opens the portal. Sessions use the existing MySQL database with encryption and secure cookies. Live browser checks verified admin sign-in to the native CMS overview, announcements editor access (200), denial of the super-admin area (403), logout, and the visible registration form (200), with no JavaScript errors. The public site remains available and private environment paths remain blocked. No synthetic student registration or academic record was created for testing. The OTP verification and subsequent administrator-approval requirements remain unchanged.

## Normalized schema and demo account parity (2026-10-30)

`main` is connected to the existing production deployment. It now runs SQLite and disposable MySQL 8.4 tests, builds the exact pushed commit, backs up live data, applies pending migrations and verifies table/column/foreign-key/unique-key readiness. Native and Docker local migrations use their own databases. Pushing migrations synchronizes schema, not local records or application keys. See [database map and upgrade rules](DATABASE.md).

The owner-authorized demo now uses all three staff accounts documented in README in production as well as development. Exactly one admin enters native Statamic; super_admin and fines use their separate Laravel workspaces. New production accounts were created through the existing staff provisioning service and existing credentials were deliberately aligned with an audit entry after a private SQL backup. No password was added to this deployment document, and normal deploys never reset account passwords.
