# Laravel + Statamic shared-hosting deployment

## 1. Audit result and release gates

This guide targets this repository: Laravel 13.38, Statamic 6.38, Inertia 2 and React/Vite. It is a deployment blueprint, not evidence that a production server has passed acceptance. Hosting credentials, domain, SMTP delivery, resource limits and a production Statamic license must be verified on the target account. No configuration can guarantee zero production errors.

ADR 021 update: this application now uses **Statamic Core with one admin**, Pro disabled. Laravel-only super_admin users use `/super-admin` and never enter the CMS; students also stay outside the CMS identity repository. No paid Pro license is required for this single-CMS-user setup. Older Pro/licensing references below apply only to an explicitly approved future upgrade. Follow [administration setup](ADMINISTRATION.md), apply the single-admin-slot migration and preserve existing accounts. Add `/super-admin` to every private-route/cache exclusion.

ADR 023 adds a Laravel-only `fines` role/workspace. Apply all pending migrations before staff seeding. Also exclude `/fines` and its subpaths from any intermediary HTML cache; these responses are private/no-store. Fines staff are not additional CMS identities.

| Area | Current finding | Deployment action |
| --- | --- | --- |
| PHP | Root Composer constraint says ^8.3; locked Symfony production dependencies require >=8.4.1 | Use 64-bit PHP 8.4.1+ for web, SSH and cron; run the platform check below. Do not bypass it |
| Database | MySQL academics/identity/audits; strict mode, utf8mb4_unicode_ci | Keep ownership; use the real provider endpoint and prefixed credentials |
| PDO | Connection timeout now configurable, default 5s; persistent connections explicitly disabled | Tune only after measuring connectivity; this does not cap active requests |
| Content | Editorial files in content/collections; custom Stache indexes already present | Preserve live content, blueprint edits and revisions across releases |
| Providers | AppServiceProvider, ContentServiceProvider, StatamicServiceProvider registered in bootstrap/providers.php; package auto-discovery enabled | Preserve registrations and package discovery; no config/app.php provider rewrite |
| Stache | Vendor configuration inherited; watcher auto, locking enabled, parallel warming off | Set watcher=false in production; warm sequentially after external changes |
| Cache/session | File cache; example uses encrypted database sessions | Keep baseline; database migrations create session/cache/job tables |
| Queue | Example uses database, which needs a consumer; OTP sends synchronously | Use sync initially, or explicitly enable a bounded cron consumer |
| Frontend | Public React assets built by Vite; native CP assets separately published by Composer hook | Ship public/build and publish public/vendor from the same dependency lock |
| Routing | Native /cp and shared /login; Statamic frontend catch-all disabled | Preserve the route and identity boundaries; cache routes only after success |
| Security | Local example has debug=true, HTTP and log mail | Use the production template; real SMTP is required for student Sign up |
| Launch content | ADR 014 identifies temporary dean copy and unverified statistics | Replace/approve before public launch; confirm institutional UAT |

Use [production.env.example](deployment/production.env.example), [public.htaccess.example](deployment/public.htaccess.example), and [public.user.ini.example](deployment/public.user.ini.example) as editable templates. They contain no real credentials. Existing local .env and public/.htaccess are not replaced automatically.

Production prerequisites: verified HTTPS; SSH or an equivalent private command runner; compatible CLI/web PHP; MySQL 8+ as required by the project; sufficient disk/inodes; writable local filesystem with functioning flock; cron; outbound SMTP; off-server backups and a tested restore. A plan supplying only MariaDB needs explicit compatibility validation before substituting it for the approved MySQL runtime.

## 2. Database and secure environment

Create a database and dedicated user in the hosting panel. Grant that user access to this database only. Migrations require schema privileges; normal operations need reads/writes. If the host supports separate deployment credentials, remove DDL privileges from the web account after migration. Never use the provider's global/root account.

```dotenv
APP_ENV=production
APP_DEBUG=false
APP_URL=https://ccs.example.edu.ph
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=u12345678_ccs
DB_USERNAME=u12345678_ccs
DB_PASSWORD="REPLACE_WITH_SECRET"
DB_SOCKET=
DB_CHARSET=utf8mb4
DB_COLLATION=utf8mb4_unicode_ci
DB_CONNECT_TIMEOUT=5
CACHE_STORE=file
SESSION_DRIVER=database
SESSION_ENCRYPT=true
SESSION_SECURE_COOKIE=true
SESSION_DOMAIN=null
QUEUE_CONNECTION=sync
```

- `127.0.0.1` forces TCP for a local database. On Unix, `localhost` commonly selects a socket. TCP avoids a missing/wrong socket path, but cannot fix an overloaded server, bad grants or a remote endpoint. Use the hostname shown by the provider when the database is elsewhere. [PHP MySQL DSN](https://www.php.net/manual/en/ref.pdo-mysql.connection.php).
- Leave DB_SOCKET blank for TCP. Remove stale DB_URL because it can override individual settings. Quote secrets containing whitespace or `#`; use dotenv-compatible escaping for embedded quotes.
- Keep utf8mb4 and strict mode. The existing utf8mb4_unicode_ci is broadly compatible; changing it does not convert existing columns. Avoid MySQL 9-only dumps/collations when restoring to MySQL 8. Use a tested logical export/import.
- Remote databases should use provider-approved TLS and the correct CA via MYSQL_ATTR_SSL_CA. Do not disable certificate verification to make a connection work. Local same-host TCP does not automatically require remote TLS settings.
- Keep APP_KEY unchanged when moving an existing installation: it protects encrypted registration drafts and sessions. Generate a key only for a genuinely new installation. Store the key with restricted backups, separately from public files.
- Keep the production .env outside the document root with mode 600 when PHP runs as the owner (640 only for an approved PHP group). Do not expose `config:show`, phpinfo, credentials or cache/config files through an HTTP diagnostics route.

The committed MySQL and MariaDB connection options in config/database.php retain the PHP 8.5 SSL-constant compatibility branch and now use:

```php
'options' => extension_loaded('pdo_mysql') ? array_filter([
    PDO::ATTR_TIMEOUT => max(1, (int) env('DB_CONNECT_TIMEOUT', 5)),
    PDO::ATTR_PERSISTENT => false,
    (PHP_VERSION_ID >= 80500 ? Mysql::ATTR_SSL_CA : PDO::MYSQL_ATTR_SSL_CA)
        => env('MYSQL_ATTR_SSL_CA'),
], static fn ($value) => $value !== null) : [],
```

The explicit filter keeps `false`; an unqualified array_filter would remove it. Laravel already supplies exception mode and native prepared statements. ATTR_TIMEOUT bounds the MySQL connection attempt, not query execution or every DNS/network stage. It is not a connection pool. [PDO attributes](https://www.php.net/manual/en/pdo.setattribute.php).

### Connection budget

With ordinary PHP requests, nonpersistent PDO connections close at request end. Avoid reconnecting inside loops, database work in boot methods, or unnecessary DB::disconnect calls. Keep transactions short and never hold row locks while sending SMTP. [PDO connection lifecycle](https://www.php.net/manual/en/pdo.connections.php).

Estimate concurrent demand as web requests using MySQL + queue consumers + scheduler/deployment connections, allowing for any additional named connections. Ask the provider for max_user_connections and PHP worker limits. File cache avoids sending every cache/Stache lookup to MySQL; database sessions still require MySQL. File sessions are an alternative on a single persistent disk, but changing drivers logs existing users out and adds disk operations. Neither choice bypasses hosting resource limits.

Use indexed/paginated queries and one bounded queue consumer if enabled. On connection exhaustion inspect your own sessions/process list when permitted; provider-wide limits need provider assistance or a larger plan. Do not raise wait_timeout globally, enable persistence, or add unlimited retries. Retry only identified transient failures with bounded, idempotent operations; never blindly retry an account creation or approval transaction.

## 3. Laravel/Statamic synchronization and caching

```dotenv
CCS_CONTENT_DRIVER=statamic
STATAMIC_STACHE_WATCHER=false
STATAMIC_STACHE_PARALLEL_WARMING=false
STATAMIC_STATIC_CACHING_STRATEGY=null
STATAMIC_PRO_ENABLED=false
```

The Stache is a disposable index of editorial files. MySQL remains authoritative for users, approvals, grades and audits. This project does not need an editorial Eloquent-driver migration. Keep the custom reader/DTO bindings, visibility indexes and application-derived CMS permissions.

- Disable the production watcher to avoid scanning file modification times on every request. Native CP saves update the relevant indexes. SFTP/Git/manual content changes require an explicit refresh; cron is not a substitute for proper deployment invalidation. [Statamic Stache](https://statamic.dev/advanced-topics/stache).
- Keep Stache locking enabled. In the installed 6.38 source, locks use storage/statamic/stache-locks and filesystem flock; changing Laravel's cache driver does not change these locks. CLI and PHP must see the same persistent storage and permissions. Do not delete active lock files or turn locking off to hide contention.
- Keep sequential warming on shared hosting. Avoid CPU auto-detection and fork/process workers on plans without suitable process limits/extensions. Warm once during maintenance, not on every request or every cron minute.
- Stache uses the default file cache here. A database cache is supported but would turn disk pressure into additional MySQL work; measure before changing. Keep file cache outside public/. Clearing all application cache also clears rate-limit state and can cause cold-cache load, so prefer Stache-specific refresh for editorial changes.
- Keep Statamic static response caching disabled for this mixed Laravel/Inertia application. Do not add rewrite rules that serve pre-rendered HTML before Laravel auth. Disable LiteSpeed/CDN full-page caching for login, registration/OTP, /cp, /student, authenticated requests and responses with private/no-store. Start with no HTML page cache for the application; static assets can be cached.
- Keep generated caches server-local. Do not upload Windows bootstrap/cache/*.php, storage/framework/views, Stache caches or public/hot. Absolute paths and development settings can be embedded there.
- Retain the shared /login and blocked native frontend auth endpoints. Do not enable Statamic's frontend catch-all or introduce a second authentication entry point.

File cache and encrypted database sessions are the baseline. `QUEUE_CONNECTION=sync` requires no daemon and fits the current synchronous OTP flow. Database queues require a consumer; merely setting the environment variable does not execute queued jobs. If jobs later create transactional side effects, dispatch after commit or implement appropriate after-commit configuration.

The current CMS has one admin; other application roles are Laravel-only. Keep Pro off for this Core setup. Multiple CMS users would require an approved Pro upgrade and license. [Statamic licensing](https://statamic.dev/getting-started/licensing).

## 4. Document root, HTTPS and routing

### Preferred: map the domain to public/

Example host layout (server paths only; local application files remain at the repository root):

```text
/home/u12345678/domains/ccs.example.edu.ph/
  ccs/                       private application root
    .env, artisan, vendor/, content/, resources/, storage/
    public/                  only HTTP document root
      index.php, .htaccess, assets/, build/, vendor/
```

1. Upload the application outside the existing public_html directory.
2. If available, set the domain's document-root field to `/home/u12345678/domains/ccs.example.edu.ph/ccs/public` and save/reload the domain configuration.
3. Hostinger plan/domain controls vary; do not assume a change-document-root button exists. Ask support whether a custom root or public_html symlink is supported for this account. If approved, point the public_html symlink to ccs/public after backing up and checking the existing directory. Do not blindly remove public_html.
4. Keep the original public/index.php paths unchanged in this layout. Test /login, /cp and a real Vite asset before DNS cutover.

Laravel requires the web root to be public/, keeping application internals out of HTTP reach. Hostinger's older Laravel 8 guide includes a project-root rewrite approach; do not use that as a reason to expose this app's private files. [Laravel deployment](https://laravel.com/docs/13.x/deployment), [Hostinger legacy layout guide](https://www.hostinger.com/support/6152127-how-to-deploy-laravel-8-at-hostinger/).

### Fixed public_html fallback

If neither a custom root nor a supported symlink is available, keep the complete application in private ccs/ and copy only the contents of ccs/public/ (including .htaccess) into public_html/. In that **server copy** of index.php, change all three bootstrap paths:

```php
// public_html/index.php: retain the rest of the original file.
if (file_exists($maintenance = __DIR__.'/../ccs/storage/framework/maintenance.php')) {
    require $maintenance;
}
require __DIR__.'/../ccs/vendor/autoload.php';
$app = require_once __DIR__.'/../ccs/bootstrap/app.php';
$app->usePublicPath(__DIR__);
$app->handleRequest(Request::capture());
```

Also call `$app->usePublicPath('/home/u12345678/domains/ccs.example.edu.ph/public_html');` in the server bootstrap/app.php before returning the application, so Artisan and HTTP agree on public_path. Refactor its fluent `return Application::configure(...)->create()` into `$app = ...->create();`, set the path, then `return $app;`. Keep this hosting-specific change tracked in the deployment overlay. Alternatively use an explicitly implemented config-aware public-path setting; an arbitrary PUBLIC_PATH environment variable alone has no effect in this repo.

Publish native CMS assets and create any approved public-media links only after that path mapping is correct. Verify public_path from CLI and HTTP. Do not maintain two independently edited public directories. Do not copy private storage/app or content into public_html. This fallback is documented, not applied to the local repository.

### Apache/LiteSpeed rules

Use the complete [production .htaccess template](deployment/public.htaccess.example) in the effective public directory. It preserves Laravel's Authorization and X-XSRF-Token forwarding, clean URLs and query strings, blocks sensitive paths/file types, and permits ACME challenges. It intentionally leaves public/vendor available for Statamic assets and public/storage available only for approved public media.

The direct-origin HTTPS rule is:

```apache
RewriteEngine On
RewriteCond %{HTTPS} !=on
RewriteRule ^ https://ccs.example.edu.ph%{REQUEST_URI} [R=302,L]
```

Replace the domain. Confirm HTTPS/certificate first; change 302 to 301 only after redirect testing. Behind a TLS-terminating proxy use the provider's HTTPS enforcement and configure Laravel trustProxies for the actual trusted proxy IP ranges/headers in bootstrap/app.php. The app currently has no explicit trustProxies configuration. Do not trust forwarded headers from arbitrary clients or use an unconditional `*` trust policy to silence redirect loops. APP_URL alone does not force incoming HTTP to HTTPS. Add HSTS only after HTTPS and subdomain coverage are confirmed. [Apache rewrite reference](https://httpd.apache.org/docs/2.4/mod/mod_rewrite.html).

Configure browser/proxy caching for fingerprinted public/build assets separately if desired. Do not apply long public cache headers to all responses. Existing unversioned logos/images receive a short static-asset TTL in the template.

### PHP limits

Prefer hPanel → PHP Configuration/Options; exact labels depend on the plan. Start with:

```ini
memory_limit=256M
max_execution_time=60
max_input_time=60
post_max_size=16M
upload_max_filesize=12M
display_errors=Off
log_errors=On
expose_php=Off
```

Use the [public .user.ini template](deployment/public.user.ini.example) only when the handler supports per-directory INI settings. CLI has its own php.ini and host-enforced ceilings still apply. Confirm limits through a temporary authenticated check and remove it afterward. Never leave phpinfo public. CGI/FastCGI may ignore unsupported settings or delay reloading them. [PHP per-directory INI](https://www.php.net/manual/en/configuration.file.per-user.php).

Hostinger documents php_value support on supported handlers, for example `php_value memory_limit 256M` in .htaccess. Use it only after checking the account's handler; unsupported php_value directives can cause HTTP 500. PHP options belong in the panel/INI first, not in the generic rewrite template. [Hostinger PHP values](https://www.hostinger.com/support/4622356-how-to-edit-php-values-via-htaccess-at-hostinger/).

## 5. Ownership and permissions

On common shared hosting PHP runs as the hosting account. Confirm the actual runtime identity rather than assuming www-data. SSH users normally cannot chown to another owner. Have support repair ownership when necessary.

| Path | Same owner as PHP | Separate trusted PHP group | Writable scope |
| --- | --- | --- | --- |
| content/ | directories 755, files 644 | directories 2775, files 664 | Editorial entries and collection metadata |
| storage/ | directories 700, files 600 | directories 2770, files 660 | Logs, sessions/cache, revisions, locks; restrict private exports to their approved readers |
| bootstrap/cache/ | directories 755, files 644 | directories 2775, files 664 | Generated framework caches |
| resources/ | directories 755, files 644 | code remains 755/644; mutable YAML subtrees 2775/664 | Only blueprints/fieldsets if edited through CP |
| .env | 600 | 640 | Readable to PHP, never public |

Example for same-owner PHP, after confirming this is the exact intended application root:

```bash
cd /home/u12345678/domains/ccs.example.edu.ph/ccs
pwd -P
id
find content bootstrap/cache -type d -exec chmod 755 {} +
find content bootstrap/cache -type f -exec chmod 644 {} +
find storage -type d -exec chmod 700 {} +
find storage -type f -exec chmod 600 {} +
find resources -type d -exec chmod 755 {} +
find resources -type f -exec chmod 644 {} +
chmod 600 .env
```

These storage modes assume PHP and CLI run as the same owner and private storage is not served directly. If approved media under storage/app/public needs a separate web-server identity, give that subtree traversal/read access (755/644) or a specific ACL; retain 700/600 for private storage. Review existing backup/export access requirements before resetting permissions. Prefer applying modes during initial provisioning and repairing only affected paths on later releases.

If the host administrator confirms a separate PHP group, they may set ownership on the exact runtime paths with `chown -R deployuser:phpgroup content storage bootstrap/cache`, then use the group modes above and an appropriate umask/default ACL so new files stay writable. Apply this only to resources/blueprints and resources/fieldsets if native schema editing is needed; do not make all PHP/React source group-writable. Never use 777. Parent directories also need traversal permission.

Test an actual CP draft save/update/delete with an authorized account, not just an SSH `test -w`: CLI and web users can differ. A content write also needs MySQL for its audit intent. Back up CMS-managed YAML schema changes, and reconcile them before uploading a release that contains older blueprints.

## 6. Build and deployment playbook

### A. Pre-flight and artifact preparation

- Approve domain, license, SMTP sender, privacy/grade policies, administrators and public copy. Preserve all supplied branding assets.
- Match the host OS/PHP/extensions in a Linux build environment when possible. Do not run production composer update or use --ignore-platform-reqs. Install from composer.lock.
- Web and CLI PHP must support the lock. Verify with `php -v`, `php -m`, and `composer check-platform-reqs --no-dev`; validate the actual web handler separately. Enable the required PDO MySQL, mbstring, XML/DOM, intl, fileinfo, OpenSSL and other extensions reported by Composer; GD/Imagick if the image pipeline needs it. CLI extensions alone do not prove web availability.
- Build Vite on the workstation/CI using the committed package lock; Node is not required to serve the built site. Node 22.12+ is a suitable build baseline for the locked Vite 7 toolchain. Ship the whole public/build directory including manifest.json and hashed chunks. Never put secrets in VITE_* variables.

```bash
# Build/CI checkout, not the running production directory.
composer install --no-dev --prefer-dist --optimize-autoloader --no-interaction --no-scripts
composer check-platform-reqs --no-dev
npm ci
npm run build
```

For a host with Composer, dependencies may instead be installed there during maintenance with the same lock and flags. `--no-scripts` avoids booting partially configured services during extraction; explicitly run discovery and asset publication below. For upload-only hosting, build vendor on compatible Linux/PHP, upload it completely, then run the same target bootstrap commands through SSH or a provider-supported private runner. Do not expose an HTTP migration/Artisan endpoint. A plan with no secure way to run maintenance commands is unsuitable for this workflow.

Exclude .git, node_modules, tests, local .env, auth.json, local databases, backups, public/hot and generated runtime caches. Preserve public/assets including supplied originals and optimized derivatives. A PHP/vendor upload must be complete before reopening traffic. public/vendor is ignored by Git and must be published or included in the artifact.

### B. Protect live state

1. Schedule a maintenance window and pause editorial writes and any queue consumer.
2. Enter maintenance mode on the old installation: `php artisan down --retry=60`. For first installation restrict the site using the host until bootstrapping is complete.
3. Back up the current database, APP_KEY/environment securely, authored content, blueprints/fieldsets, approved uploads and storage/statamic revisions. Keep backups outside the document root and copy off-server. Verify a restore on an isolated environment. DB and filesystem backups must represent a consistent write-frozen state.
4. Upload application code/dependencies/build without replacing live .env, content, revisions or uploads. Review schema-file changes separately. Avoid rsync --delete against live writable directories and never sync an empty content checkout over live content.
5. Configure private production .env, document root, PHP, filesystem ownership and HTTPS. For an existing installation retain APP_KEY. For a new installation only, leave APP_KEY blank and run `php artisan key:generate --force` before any encrypted data is created.

An in-place maintenance deployment is the baseline for a small shared account. If using release directories, explicitly share persistent content/storage/assets and account for schema changes. Do not assume symlinks or atomic releases are available on every plan.

### C. Target commands

Run as the hosting account from the private application root. Replace `php` with the verified absolute PHP 8.4.1+ binary where needed. Fail immediately on an error and keep the site in maintenance; do not paste later commands after a failed migration.

```bash
set -e
cd /home/u12345678/domains/ccs.example.edu.ph/ccs

php artisan config:clear
php artisan route:clear
php artisan view:clear
php artisan event:clear

php artisan package:discover --ansi
php artisan statamic:install --no-cache-clear
composer check-platform-reqs --no-dev

php artisan migrate --force
php artisan migrate:status
php artisan ccs:check

php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan statamic:stache:refresh
# On an already-cleared/new Stache, statamic:stache:warm is also available.
# refresh clears then warms, which is necessary after external content changes.
```

This repository's Composer post-autoload hook normally performs package discovery and statamic:install. The explicit commands above cover --no-scripts artifact builds and publish native prebuilt CP assets from the installed vendor version. They do not install a new CMS package. Native Statamic uses Vue assets independently of the public React Vite build.

Do not run composer setup, migrate:fresh, migrate:refresh, db:wipe, a demo seeder or the legacy importer as a production deployment step. `ccs:import-statamic` is only for an explicitly planned legacy content migration. `php artisan ccs:create-account` may provision the first approved super_admin interactively; it is not a default credential seed.

`config:cache` must run on the server after final .env setup. Application code must read config(), not env() outside configuration files. Route cache must return success; if serialization fails, stop, retain uncached routes only as a deliberate temporary fallback, and fix the reported route. Do not assume all package/addon versions can be cached. Avoid a blanket optimize:clear on a busy application: it can flush the default cache/rate limits. After OPcache deployments, use the host-supported PHP restart/reset mechanism if stale code persists; never add a public opcache-reset script.

Student avatar uploads use the approved public disk, so run `php artisan storage:link` during initial setup and verify an uploaded image URL. It exposes storage/app/public only, never storage/app/private, logs, registration payloads or database exports. Check the effective public_path first in a split public_html layout. The existing link must point to the correct persistent public media directory after deployments.

### D. Scheduler and optional queue

The existing scheduler prunes old unverified registrations hourly. Configure one every-minute cron entry; use the full confirmed PHP binary path. `flock` is a Linux tool and must be available; otherwise use the host's non-overlap facility.

```cron
* * * * * cd /home/u12345678/domains/ccs.example.edu.ph/ccs && /usr/bin/flock -n storage/framework/scheduler.lock /usr/bin/php artisan schedule:run >> storage/logs/scheduler-cron.log 2>&1
```

Verify cron actually fires with the right PHP/environment, protect and rotate the log. Scheduled public release/expiry is evaluated by queries; cron is not what publishes those entries.

Initially keep QUEUE_CONNECTION=sync. If switching to database with DB_QUEUE_RETRY_AFTER=90, a small optional consumer is:

```cron
* * * * * cd /home/u12345678/domains/ccs.example.edu.ph/ccs && /usr/bin/flock -n storage/framework/queue-cron.lock /usr/bin/php artisan queue:work database --stop-when-empty --max-time=45 --timeout=30 --tries=3 --sleep=1 >> storage/logs/queue-cron.log 2>&1
```

Confirm pcntl/timeouts are supported before relying on worker timeout enforcement; otherwise retain sync until the provider supports a reliable consumer. Keep per-job timeout shorter than retry_after, bound job work, review failed jobs before retrying, and ensure idempotency. Stop/restart workers across code changes. The host may enforce shorter process limits, and cron processing adds delivery latency. Current registration OTP delivery remains synchronous regardless of the queue setting.

### E. Verification and reopening

1. Check HTTPS, no redirect loop, secure/HttpOnly/SameSite cookie, correct APP_URL, and no requests to localhost/Vite dev server. Check /up, then an actual DB-backed login and CMS operation; /up alone does not prove MySQL/SMTP/content health.
2. Verify /, /about, /programs, /faculty, /news, /login, /register and native /cp assets. Check public/build/manifest.json exists privately on disk and referenced JS/CSS return 200.
3. With approved synthetic accounts/content, verify that only admin enters /cp, only super_admin enters /super-admin, and each is blocked from the other staff area. Students cannot access either; anonymous/pending/rejected students cannot read private routes. Test two distinct students for own-record isolation. Do not create invented official grades.
4. Create a private test draft, publish it and verify visibility, future release, expiry, archive and student-only announcement boundaries. Reopen after a Stache refresh and confirm changes persist. Clean up approved smoke-test content with its audit history preserved.
5. Deliver an OTP to a real test inbox, verify expiry/resend, then confirm the account remains pending until admin approval. Log/array/failover mail drivers intentionally block normal registration. Check SPF/DKIM/DMARC and provider limits. SMTP acceptance is not proof of inbox delivery.
6. Probe /.env, /.git/config, /content/collections/pages.yaml, /storage/logs/laravel.log and /composer.json: each must be 403/404 without file contents. Confirm authorized grade responses carry private/no-store and intermediaries do not cache them.
7. Confirm migration status, scheduler, writable CMS paths and error logs; record backup/restore evidence and license status. Keep production debug off when diagnosing.
8. Use a secret maintenance bypass URL for browser acceptance if supported; keep the bypass secret out of logs/shared screenshots. Once checks pass, run `php artisan up`, then repeat anonymous/public and login smoke checks through the normal domain.

## 7. Diagnostics and rollback

| Symptom | Checks and corrective action |
| --- | --- |
| 500/blank response | Check hosting PHP error log first, then private storage/logs; PHP >=8.4.1 for web/CLI, missing vendor/ext, unreadable .env, invalid APP_KEY, cache ownership, unsupported .htaccess directives. Keep APP_DEBUG=false |
| SQLSTATE 2002 refused/timeout/socket | Check provider DB endpoint/port, DB_SOCKET and DB_URL overrides, service/firewall and grants; 127.0.0.1 works only for same-host TCP. A wrong local socket is different from an overloaded remote DB |
| SQLSTATE 1045/1049 | Full prefixed username/database, password quoting, database grants, stale config cache; fix then config:cache. Do not print the password |
| SQLSTATE 1040/1203 | Too many connections / per-user cap: inspect workload, concurrent workers, long queries/transactions and provider quota. File cache and fewer workers help; persistent connections and higher timeouts do not solve the cap |
| SQLSTATE 2006/2013 | Server gone away/lost connection: inspect long idle work, packet size, query size and server logs. Reconnect/retry only when safe; do not repeat non-idempotent operations blindly |
| 404 except homepage | Wrong document root, missing dotfile upload, mod_rewrite/AllowOverride restriction, stale routes or index.php fallback; verify effective root first |
| Missing React/CP CSS or JS | Vite build/manifest/public/hot, incomplete uploads, ignored public/vendor, mismatched assets/dependencies, split public_path, bad HTTPS/CDN URLs. Republish statamic:install and upload matching Vite build |
| 419 / login immediately lost | HTTPS detection/trusted proxy, SESSION_DOMAIN/cookie collision, session table/writability, encryption key or stale cached config. Check cookies and sessions without disabling CSRF |
| Endless HTTPS redirects | Origin TLS differs from browser TLS; remove incompatible origin redirect, use provider enforcement and trust only verified proxies |
| CP saves fail or stale content | Web-user filesystem rights, MySQL audit write/grants, lock owner/process, disk/inodes, disabled watcher after external edits. Pause writes, reconcile audit intent vs actual file, run one Stache refresh |
| Timeout/out of memory during warm | Use CLI sequential warming during maintenance; inspect content size, malformed YAML and host limits. Increase measured CLI memory only within plan capacity; do not disable locks |
| Mail unavailable / OTP missing | MAIL_MAILER=smtp, scheme/port/credentials/from authorization, egress, provider limits and spam folder. Rebuild config cache. Do not enable log-mail fallback as a delivery workaround |
| 503 after upload | Maintenance file still present or deployment failed. Resolve failure and verify before artisan up |

Rollback begins with maintenance and a new snapshot of current state. Restore the matching code/vendor/build release and rebuild server caches. Keep current editorial files unless a deliberate coordinated restore is required. Prefer forward-compatible migrations; an automatic migrate:rollback can destroy accounts or data and is not the default recovery action. If restoring a database snapshot is necessary, reconcile newer registrations, approvals, content and audits with the matching filesystem snapshot. Retain the original APP_KEY. Verify authorization/privacy and normal-domain checks again before reopening.

## 8. Verification record for this audit

The PDO option changes apply to MySQL/MariaDB only; they do not alter roles, content ownership or frontend behavior. Documentation templates require editing and target-server validation before use. Local automated results are recorded in the task handoff; they cannot validate Apache/LiteSpeed parsing, Linux ownership, hosting quotas, production DB handshakes, a paid license or actual SMTP inbox delivery.

Audit verification: 55 PHPUnit tests / 940 assertions passed on isolated SQLite; npm production build passed; Composer non-dev platform requirements passed on local PHP 8.4.23; PHP syntax, Pint and git diff whitespace checks passed. config:cache, route:cache and view:cache succeeded using isolated testing paths, then those caches were cleared. The first cache-command attempt used forward-slash absolute Windows paths that Laravel treated as relative; the successful retry used application-relative cache paths. No production cache was generated or uploaded. No live hosting or MySQL acceptance is implied; Stache warming remains a target deployment check.

Supporting references: [Laravel deployment](https://laravel.com/docs/13.x/deployment), [Statamic deployment](https://statamic.dev/getting-started/deploying), [migration/rollback boundaries](STATAMIC_MIGRATION.md), [registration operations](REGISTRATION.md).
