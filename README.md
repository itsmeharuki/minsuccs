# MinSU CCS

Department website and student portal for the College of Computer Studies. Laravel 13, Statamic 6 Core, Inertia 2, React and TypeScript run in one application. Docker development uses SQLite; the existing native/shared-hosting setup supports MySQL.

## Choose the correct login

**Using Docker Compose? Open http://127.0.0.1:8080/login and use the [Docker seed credentials](#docker-development-seed-credentials).**

| Running setup | Sign-in URL | Credentials |
| --- | --- | --- |
| Docker Compose / SQLite | http://127.0.0.1:8080/login | [Docker admin, fines and super admin](#docker-development-seed-credentials) |
| Native PHP / MySQL, without Docker | http://127.0.0.1:8000/login | [Existing native accounts](#current-native-mysql-seeded-credentials) |

These installations use separate databases. Their account emails match, but their passwords differ. Check the browser port before copying a password. If your browser saved a password for the other setup, replace the autofilled password with the matching one below. A custom `DOCKER_PORT` changes the Docker URL.

The development login page identifies the setup as **Docker** or **Native**. Docker uses a separate session cookie so signing in on port 8080 does not replace the native port 8000 session. After updating Compose, run `docker compose --env-file .env.docker up -d` to apply the cookie setting, then sign in again. For a failed login, open a private browser window at the exact URL above and manually enter the matching credentials; use the eye button to check for extra spaces or copied backticks. Docker's credentials command below checks the saved password against the database without resetting accounts. With `APP_ENV=local`, a rejected attempt writes `Local sign-in rejected` to `storage/logs/laravel.log` with server, database driver and a reason (`password_mismatch`, `account_not_found` or `account_not_allowed`); it never logs email or password. Docker logs are inside its storage volume: `docker compose --env-file .env.docker exec --user www-data app tail -n 20 storage/logs/laravel.log`. This diagnostic and setup label are disabled outside the local environment.

## Docker installation using Windows and WSL 2

This section covers installation through the first login. Docker installs PHP, Composer, Node, Laravel, Statamic and frontend dependencies from this project's lock files. SQLite runs inside a persistent Docker volume; you do not need to install MySQL for this setup.

**Already using Docker in Kali WSL?** Run the checks in Step 3. If Docker and Compose work, continue at Step 4. Keep your existing engine and volumes.

### 1. Prepare Windows

- Use a Windows version supported by [Docker Desktop's current requirements](https://docs.docker.com/desktop/setup/install/windows-install/).
- Enable virtualization in BIOS/UEFI. In Task Manager → Performance → CPU, check **Virtualization: Enabled**.
- Have at least 8 GB of RAM, available disk space for images, and internet access for the first build.
- Commands marked **PowerShell** run in Windows. Commands marked **WSL terminal** run inside Ubuntu or Kali.

### 2. Install or update WSL 2

Open **Start → PowerShell → Run as administrator**. Check what is installed:

```powershell
wsl --version
wsl --list --verbose
```

If WSL or a Linux distribution is missing, list available distributions:

```powershell
wsl --list --online
```

Choose **one** distribution. For Kali:

```powershell
wsl --install -d kali-linux
```

Or use Ubuntu instead:

```powershell
wsl --install -d Ubuntu
```

Restart Windows if requested. Open the installed distribution from Start and create its Linux username/password. Linux password input does not display characters; type it and press Enter. This password is for `sudo`, separate from the project's staff accounts.

Back in **PowerShell**, update WSL and check the distribution's version:

```powershell
wsl --update
wsl --set-default-version 2
wsl --list --verbose
```

The distribution must show **VERSION 2**. If an existing Kali installation shows VERSION 1, convert it:

```powershell
wsl --set-version kali-linux 2
```

For Ubuntu, replace `kali-linux` with `Ubuntu`. Setting the default version alone does not convert an existing distribution. These commands follow [Microsoft's WSL installation guide](https://learn.microsoft.com/en-us/windows/wsl/install).

### 3. Set up one Docker engine

Choose the route that matches your machine:

| Route | Use when | Where Docker runs |
| --- | --- | --- |
| A. Docker Desktop + WSL integration | New Windows setup with Desktop | Desktop manages the engine; WSL uses its CLI integration |
| B. Docker Engine inside Kali WSL | Keeping the existing native Kali setup or using WSL without Desktop | Docker service runs inside Kali |

Complete **A or B**, then run the verification below. Avoid installing both engines in the same WSL distribution. They use separate Docker state; switching engines does not automatically move existing project volumes.

#### Route A — Docker Desktop with WSL integration

1. Download the current stable [Docker Desktop for Windows installer](https://docs.docker.com/desktop/setup/install/windows-install/), matching your CPU architecture.
2. Run the installer and select the **WSL 2** backend when prompted.
3. Start **Docker Desktop** and wait for the engine to become ready.
4. Open **Settings → General** and enable **Use the WSL 2 based engine**, if shown.
5. Open **Settings → Resources → WSL Integration** and enable your `kali-linux` or `Ubuntu` distribution. Apply the changes.
6. Use **Linux containers**. If WSL Integration is missing, check whether Desktop is in Windows-container mode.
7. Close and reopen your WSL terminal after enabling integration.

Do not run the Route B package-install commands with this route. See [Docker's WSL integration instructions](https://docs.docker.com/desktop/features/wsl/).

#### Route B — Docker Engine directly inside Kali WSL

These package commands are for **Kali**, including Kali inside WSL. Ubuntu users can use Route A; native Engine on Ubuntu requires [Docker's Ubuntu repository instructions](https://docs.docker.com/engine/install/ubuntu/).

Open Kali from **PowerShell**:

```powershell
wsl -d kali-linux
```

In the **Kali terminal**, check for an existing installation:

```bash
docker version
docker compose version
ps -p 1 -o comm=
```

If both Docker Client and Server appear and Compose works, skip installation. If only the Client appears, try starting the existing service with `sudo systemctl start docker` before installing anything.

If PID 1 is not `systemd`, install its packages and edit the WSL configuration in **Kali**:

```bash
sudo apt update
sudo apt install -y systemd systemd-sysv nano
sudo nano /etc/wsl.conf
```

Add or update this section, preserving existing settings and avoiding duplicate `[boot]` sections:

```ini
[boot]
systemd=true
```

Save with **Ctrl+O**, Enter, then **Ctrl+X**. In **PowerShell**, stop WSL and reopen Kali; this also stops other running WSL applications:

```powershell
wsl --shutdown
wsl -d kali-linux
```

Check `ps -p 1 -o comm=` again. This setup follows [Microsoft's WSL systemd guide](https://learn.microsoft.com/en-us/windows/wsl/systemd).

For a fresh Kali Docker installation, run in the **Kali terminal**:

```bash
sudo apt update
sudo apt install -y ca-certificates curl git
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/debian/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
printf 'deb [arch=%s signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/debian trixie stable\n' "$(dpkg --print-architecture)" | sudo tee /etc/apt/sources.list.d/docker.list
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo systemctl enable --now docker
sudo usermod -aG docker "$USER"
```

This uses the Debian stable repository specified in [Kali's Docker guidance](https://www.kali.org/docs/containers/installing-docker-on-kali/). Do not substitute `kali-rolling` for `trixie`. For an existing conflicting Docker/containerd installation, follow [Docker's conflict-resolution instructions](https://docs.docker.com/engine/install/debian/#uninstall-old-versions) before replacing packages.

Docker-group membership grants administrator-level access to the host. After adding your user, type `exit`, then reopen Kali with `wsl -d kali-linux` from PowerShell to refresh group membership.

#### Verify Docker before continuing

In your **WSL terminal**:

```bash
docker version
docker compose version
docker run --rm hello-world
```

Expected results:

- `docker version` shows both **Client** and **Server**.
- `docker compose version` prints an installed Compose version.
- `hello-world` prints its success message.

If these fail, use the troubleshooting table below before building the project.

### 4. Open the project in WSL

For this existing Windows checkout, run in **WSL**:

```bash
cd /mnt/c/Users/escar/Music/minsuccs
ls Dockerfile compose.yaml .env.docker.example
```

The three filenames should appear. Stay in this directory for all following project commands.

For a teammate's new machine, clone into Linux home storage. Replace `YOUR_REPOSITORY_URL` with the team's repository URL:

```bash
sudo apt update
sudo apt install -y git
mkdir -p ~/projects
cd ~/projects
git clone "YOUR_REPOSITORY_URL" minsuccs
cd minsuccs
```

Use one checkout consistently. A clone in `~/projects/minsuccs` and the checkout under `/mnt/c/Users/...` are different folders; CMS source edits belong to the checkout you started Docker from. Migration of existing Docker data is covered in the [backup/restore guide](docs/DOCKER.md#move-an-existing-docker-installation-to-another-pc).

### 5. Configure the private Docker environment

In **WSL**, create `.env.docker` only if it does not already exist:

```bash
sudo apt update
sudo apt install -y nano
if [ ! -f .env.docker ]; then cp .env.docker.example .env.docker; fi
id -u
id -g
nano .env.docker
```

Set the UID/GID to the two numbers printed above. A typical configuration is:

```dotenv
DOCKER_PORT=8080
DOCKER_APP_URL=http://127.0.0.1:8080
DOCKER_UID=1000
DOCKER_GID=1000
```

Save and exit Nano. Matching the Linux user's UID/GID lets the CMS write its content/blueprint bind mounts. Preserve the remaining example settings. The example includes the development passwords listed below, so a fresh clone can use the same accounts. Keep those values for the documented local setup. To use private passwords, replace them before the first startup; blank values generate unique passwords instead.

Keep the existing `.env` for your native installation. Docker uses `.env.docker` and its own SQLite/storage volumes. Include `--env-file .env.docker` on the Compose commands below so the selected port and build UID/GID are applied.

### 6. Build and start the project

In **WSL**, check the configuration and start:

```bash
docker compose --env-file .env.docker config --quiet
docker compose --env-file .env.docker up -d --build
docker compose --env-file .env.docker ps
docker compose --env-file .env.docker logs --tail=80 app
```

The first build downloads images/packages and compiles PHP extensions; allow it to finish. Later builds reuse cached layers. `config --quiet` returns without output when valid. The `app` container should eventually show **healthy** in `ps`. Look for **Docker initialization complete** in the logs.

The build installs locked dependencies. Startup applies every migration, checks the schema, seeds the three staff roles and warms Statamic's Stache. You do not need to run `composer install`, `npm install` or `php artisan serve` on Windows.

Startup initializes CMS website settings, supplied identity images and the existing public page copy separately from staff seeding. Existing content/drafts are preserved. Uploaded images persist in the storage volume; move/back up it together with `content/`. See [website content and image guide](docs/WEBSITE_CONTENT.md).

With **Route B**, keep a Kali terminal open while developing. For a terminal that stays attached to the application logs, run:

```bash
docker compose --env-file .env.docker up
```

Use another WSL terminal for the next steps. Ctrl+C in the attached terminal stops the app. With Route A, keep Docker Desktop running.

### 7. Get credentials and open the application

In a second **WSL terminal**, open the same project folder, then run:

```bash
docker compose --env-file .env.docker exec --user www-data app php docker/credentials.php
docker compose --env-file .env.docker exec --user www-data app php artisan ccs:check
```

The first command checks the saved seed passwords against the current database and prints only valid credentials. If an account password was changed or the account is unavailable, it reports that instead of printing a stale password. The schema check should report **Database schema ready**. In your **Windows browser**, open:

| Open | Address |
| --- | --- |
| Website | http://127.0.0.1:8080 |
| Shared sign in | http://127.0.0.1:8080/login |
| Admin CMS | http://127.0.0.1:8080/cp |
| Fines workspace | http://127.0.0.1:8080/fines |
| Super admin | http://127.0.0.1:8080/super-admin/dashboard |

Fresh Docker databases seed only these staff identities:

#### Docker development seed credentials

These credentials are configured in `.env.docker.example`. Copy it to `.env.docker` before the first startup to seed the same accounts on another PC. Sign in at http://127.0.0.1:8080/login.

**Docker / port 8080 only.** The native MySQL passwords listed later are for port 8000 and will not work with the unchanged Docker seed.

| Account | Email | Password | Destination |
| --- | --- | --- | --- |
| CMS admin | `admin@minsuccs.test` | `Ccs9!925697fdf4474470710abd568c61e731` | `/cp` |
| Fines staff | `fines@minsuccs.test` | `Ccs9!fb47e194dc44c2a3967ff4a33db04eb4` | `/fines` |
| Super admin | `superadmin@minsuccs.test` | `Ccs9!44545f5537f5203ffe592e31d0bf4c39` | `/super-admin/dashboard` |

These are shared **local development** passwords; use private credentials for deployment or real student data. Only admin enters Statamic Core; fines and super admin use their Laravel areas.

**Already ran Docker before this update?** Existing `.env.docker` files and volumes keep their original accounts. Rebuilding, running `db:seed`, or editing `.env.docker` does **not** reset existing passwords. Run the credentials command above to retrieve the verified passwords for that installation. If you previously changed a password in account settings, use that current password; the command reports the old seed password as invalid. Do not run `down -v` or `migrate:fresh` to fix a login.

**Fresh teammate setup:** copy the updated `.env.docker.example`, set the UID/GID, then run `docker compose --env-file .env.docker up -d --build`. The three passwords in this table will work when the example seed values are unchanged. If you choose custom or blank password values before the first startup, use the credentials command for that installation instead. Restoring paired volumes preserves their original credentials.

No students, fines or grades are seeded. SQLite, uploads and the app key survive container recreation in named volumes. CMS content/blueprint edits appear in the checkout. Student signup needs approved SMTP configuration; the default log mailer intentionally blocks OTP registration.

### 8. Start again, update or stop

After restarting Windows, open your WSL distribution and project directory. Start **Docker Desktop** for Route A, or run `sudo systemctl start docker` in Kali for Route B. Then:

```bash
docker compose --env-file .env.docker up -d
docker compose --env-file .env.docker ps
```

Rebuild after pulling changes or editing PHP/React:

```bash
git pull --ff-only
docker compose --env-file .env.docker up -d --build
docker compose --env-file .env.docker exec --user www-data app php artisan ccs:check
```

Review or commit your work before pulling. This setup serves built frontend assets; rebuilding applies source changes. For tests inside Docker:

```bash
docker compose --env-file .env.docker exec --user www-data app sh docker/test.sh
```

The wrapper uses an isolated test database. Always use `--user www-data` for application CLI commands to keep cache/log files writable by the web process.

Stop and remove containers while preserving the database/uploads:

```bash
docker compose --env-file .env.docker down
```

**Do not add `-v`** during normal updates: it deletes the database and application storage, including the key and uploads. Teammates share reviewed source and both lock files through Git; each has private `.env.docker` and database state. See [collaboration and backups](docs/DOCKER.md).

### 9. WSL/Docker troubleshooting

| Problem | What to do |
| --- | --- |
| WSL installation error / virtualization unavailable | Enable BIOS/UEFI virtualization, update WSL and restart Windows. Check [Microsoft's WSL troubleshooting](https://learn.microsoft.com/en-us/windows/wsl/troubleshooting). |
| Distribution shows VERSION 1 | Convert it in PowerShell with `wsl --set-version kali-linux 2`, using the exact distribution name from `wsl --list --verbose`. |
| `docker: command not found` | Route A: enable that distribution's Desktop integration and reopen WSL. Route B: complete the Kali package installation. |
| Docker Client appears but no Server | Route A: start Desktop. Route B: run `sudo systemctl start docker`, then `docker version`. |
| `System has not been booted with systemd` | Follow Route B's `/etc/wsl.conf` instructions, restart WSL and check PID 1. |
| Docker socket permission denied | Route B: add the Linux user to the docker group and reopen the WSL session. Check `id -nG` includes `docker`. |
| `docker compose` is unavailable | Route A: update Desktop. Route B: install `docker-compose-plugin` from the configured Docker repository. |
| `no configuration file provided` | Change to the project root; `ls compose.yaml` must find the file. |
| Missing `.env.docker` | Complete Step 5 from the project root. Keep an existing environment file. |
| Port 8080 is occupied | Set `DOCKER_PORT=8081` and `DOCKER_APP_URL=http://127.0.0.1:8081`, then run `up -d` again and browse port 8081. |
| Container exited or unhealthy | Read `docker compose --env-file .env.docker logs --tail=120 app`. Fix the reported error before retrying; do not reset the database. |
| CMS content is not writable | Match `DOCKER_UID/GID` to the checkout owner's Linux IDs and rebuild. Check source ownership; do not use chmod 777. |
| Website stops after closing Kali | With native Engine, keep an active WSL session while developing; use the attached `docker compose ... up` command in Step 6. |
| Browser cannot open port 8080 | Confirm the app is healthy and test `curl -I http://127.0.0.1:8080` inside WSL. If WSL responds but Windows does not, check WSL networking/firewall policies; do not use the container's private IP. |
| Missing key when restoring a database | Restore matching SQLite and storage backups together; keep the original app key. See [restore instructions](docs/DOCKER.md#move-an-existing-docker-installation-to-another-pc). |

Installation references checked on 2026-10-28: [Microsoft WSL](https://learn.microsoft.com/en-us/windows/wsl/install), [Docker Desktop + WSL](https://docs.docker.com/desktop/features/wsl/), and [Kali Docker](https://www.kali.org/docs/containers/installing-docker-on-kali/).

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

### Current native MySQL seeded credentials

Verified on the existing local MySQL installation on 2026-10-28. Sign in at http://127.0.0.1:8000/login. These passwords differ from the Docker installation above.

**Native / port 8000 only.** If you started the app using Docker Compose, use the [Docker seed credentials](#docker-development-seed-credentials) at http://127.0.0.1:8080/login instead. This table describes the existing native database; a teammate's fresh Docker setup uses the Docker table.

| Account | Email | Password | Destination |
| --- | --- | --- | --- |
| CMS admin | `admin@minsuccs.test` | `Cc9!e6979cbc37745fbde5ac` | `/cp` |
| Fines staff | `fines@minsuccs.test` | `Fn9!4022f297665c5ccb59be` | `/fines` |
| Super admin | `superadmin@minsuccs.test` | `Cc9!a8450b613de6fb9a9d7c` | `/super-admin/dashboard` |

These are existing local development accounts, not credentials automatically created by a new native installation. New native installations use the explicit staff seeding instructions below. No account/password reset is needed to use the existing installation.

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
php artisan ccs:initialize-website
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

Use **Website content** in the sidebar or overview, then choose the section you want to manage:

| Collection | Appears on |
| --- | --- |
| About & pages | `/about`, `/contact`, `/privacy`, `/accessibility` |
| Programs | `/programs` and `/programs/{slug}`; homepage program list |
| Faculty | `/faculty` and `/faculty/{slug}` |
| Announcements | `/announcements`; matching student announcements; homepage public updates |
| News | `/news` and `/news/{slug}`; homepage news |
| Events | `/events` and `/events/{slug}`; student events; upcoming homepage events |
| Gallery | `/gallery` and `/gallery/{slug}`; currently text entries |

For Pages, use the exact slug `about`, `contact`, `privacy` or `accessibility` to update the corresponding page. An arbitrary new Pages slug does not create a new public route. Page layouts and navigation remain in the frontend code.

### Configure About CCS, Programs, Faculty and News

Use **Website content → About & pages** for section introductions, then publish the entry:

| Page slug | Editable content |
| --- | --- |
| `about` | Title and summary on the homepage; title, summary and body on `/about` |
| `programs` | Homepage section title/summary; title, summary and body on `/programs` |
| `faculty` | Title, summary and body on `/faculty` |
| `news` | Homepage News & updates title/summary; title, summary and body on `/news` |

Individual program, faculty and news entries are managed in their matching **Programs**, **Faculty** and **News** collections. Draft, scheduled, expired and archived content stays hidden according to the normal publication rules. No frontend code changes are needed to update these texts.

### Create, edit and publish

For homepage/dean photos and message, branding, statistics, navigation, contact details and footer copy, open **Website settings**. Faculty profiles now include **Faculty photo** and **Position**; collections have cover uploads, and Gallery supports ordered album photos. See [website content and image guide](docs/WEBSITE_CONTENT.md) for the full CMS-to-public-page map.

For news, open **Website content → News → Create Entry**. The collection screen offers entry actions; collection configuration, blueprint editing and view scaffolding are hidden because they are outside this admin workspace. Old bookmarks to those setup pages return to Overview.

1. Open a collection and choose **Create Entry**.
2. Fill in **Title**, **Short summary** and **Body**. Summary and body use plain text; do not enter HTML.
3. Check the **Slug**. Use a unique lowercase slug such as `orientation-schedule`. On mobile, open the **Sidebar** tab to find it. Changing a published slug changes its detail URL.
4. For events, enter **Starts at**, optional **Ends at**, and **Venue**. End time must follow start time.
5. Choose **Save Draft** to keep the entry hidden.
6. To publish, open the entry, turn on **Published**, and choose **Save & Publish**.
7. Open the matching public URL to check the result. Student-only announcements should be checked from a student account.

Saving normally returns to the same collection list. Select the saved entry's title to reopen it. To edit an existing entry, open it from its collection, make your changes and save. To unpublish it, turn off **Published** and choose **Save & Unpublish**. The entry remains in the CMS but disappears from the public/student readers.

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

Use **Student records** and **Account** in the CMS sidebar. **Overview** returns to the dashboard:

| Tool | Use |
| --- | --- |
| Overview | Pending registrations, student/draft counts and links to website sections |
| Student directory | Search student records by name or student number; read-only |
| Student approvals | Review email-verified pending registrations; approve or reject with a reason |
| Student fines | Record fines and update paid, unpaid or waived status |
| Account settings | Change your administrator password using your current password |

Student accounts, enrollments, grades and audit records remain in the relational database (SQLite in Docker, MySQL in native hosting). Never enter private student records or grades into collection fields or public assets.

The current release includes a read-only own-grade student portal and CMS image/album uploads. Grade entry/import/correction, roster editing and password recovery are not implemented. Only supported CMS tools are exposed; structural configuration stays locked.

## Student registration and approval

Students open `/register`, enter their ID, name, email, year/section and password, then select **Sign up**. The OTP form opens after the request succeeds. Year choices are First year through Fourth year. Email verification does **not** sign them in. The verified registration waits in **CMS → Student records → Student approvals**. An admin or super admin checks the details and approves or rejects it. Only approved, active students can sign in. A rejection requires a reason; pending/rejected registrations remain blocked even if an active flag is changed elsewhere.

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
