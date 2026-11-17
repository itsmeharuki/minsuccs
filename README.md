<p align="center">
  <img src="docs/assets/ccs-logo-circle.svg" alt="MinSU College of Computer Studies logo" width="140" height="140">
</p>

<h1 align="center">MinSU CCS</h1>
<p align="center"><strong>College Website & Student Portal</strong><br>Mindoro State University Main Campus</p>

<p align="center">Jeremie Bacay<br>BSIT III - F1</p>
<p align="center">John Joshua M. Escarez<br>BSIT III - F2</p>
<p align="center">Jonash C. Ramirez<br>BSIT III - F3</p>

## About the project

Installable app and opt-in browser alerts: see [PWA & notification setup](docs/PWA_NOTIFICATIONS.md).

MinSU CCS brings college information and student services into one responsive web application. Visitors can explore academic programs, faculty, announcements, news, events and campus galleries. Approved students can access their own released grades, fines and account information through a protected portal.

Staff workspaces support website content, student approvals, student records and fines. Each account has a dedicated workspace based on its role. Academic records remain separate from public website content.

| Layer              | Technology                                          |
| ------------------ | --------------------------------------------------- |
| Application        | Laravel 13 · PHP 8.4                               |
| Frontend           | React · TypeScript · Inertia.js 2 · Tailwind CSS |
| Content management | Statamic 6 Core                                     |
| Local environment  | Docker Compose · Apache · SQLite                  |

## 1. Install Docker

### Existing Windows / Laragon installation

If this checkout already has its native `.env`, database and dependencies, start MySQL in Laragon and run from the project root:

```powershell
npm.cmd run dev:local
```

Open **http://127.0.0.1:8000** and keep the terminal open. This starts Laravel and Vite together using an installed Laragon PHP version **8.4.1 or newer**, as required by the locked dependencies, even if the terminal's default PHP is 8.3. It checks database readiness without applying migrations or resetting records. Ctrl+C stops both servers. To select a specific PHP executable, set `$env:CCS_PHP_BINARY` before running the command.

Public uploads require `public/storage` to link to `storage/app/public`. If images are missing, run `artisan storage:link` with the same compatible PHP. Preserve any real files in an existing `public/storage` directory before replacing it with a link. The Docker instructions below describe a separate local environment with its own data.

### Windows

1. Install [Git](https://git-scm.com/downloads) and [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/).
2. Use Docker Desktop's **WSL 2 backend** and **Linux containers**. Enable hardware virtualization if required by the installer.
3. Start Docker Desktop and wait for the engine to be ready.

If WSL is missing, run in **PowerShell as administrator**, then restart Windows if prompted:

```powershell
wsl --install
wsl --update
```

For Ubuntu or Kali terminals, enable the distribution under **Docker Desktop â†’ Settings â†’ Resources â†’ WSL Integration**. See the [official WSL integration guide](https://docs.docker.com/desktop/features/wsl/).

### Linux / Kali

Install Docker Engine and the Compose plugin using the official [Docker Engine instructions](https://docs.docker.com/engine/install/) or the project's [Kali setup guide](docs/DOCKER.md#kali-linux-native-docker-engine). Keep an existing working Docker installation.

### Verify Docker

Run in **PowerShell** or your **Linux / WSL terminal**:

```sh
docker version
docker compose version
docker run --rm hello-world
```

`docker version` should show both **Client** and **Server**. Docker installs the application's PHP, Composer and frontend dependencies during the build. Separate local PHP, Node.js and MySQL installations are unnecessary.

## 2. Set up the project

Clone the repository and enter its root folder. If you already have the project, open a terminal in that folder instead.

```sh
git clone https://github.com/itsmeharuki/minsuccs.git
cd minsuccs
```

Create `.env.docker` **once**. Keep the existing file on later runs.

**Windows PowerShell**

```powershell
if (!(Test-Path .env.docker)) { Copy-Item .env.docker.example .env.docker }
```

**Linux / WSL / Kali**

```bash
[ -f .env.docker ] || cp .env.docker.example .env.docker
id -u
id -g
```

On Linux/WSL, set `DOCKER_UID` and `DOCKER_GID` in `.env.docker` to the two numbers printed above so the CMS can write to your checkout. The default configuration is:

```dotenv
DOCKER_PORT=8080
DOCKER_APP_URL=http://127.0.0.1:8080
DOCKER_UID=1000
DOCKER_GID=1000
```

The example includes local development staff credentials. Set custom values before the first startup if needed. Existing accounts retain their passwords on rebuild or restart.

## 3. Build and run

Run all Compose commands from the **project root**:

```sh
docker compose --env-file .env.docker config --quiet
docker compose --env-file .env.docker up -d --build
docker compose --env-file .env.docker ps
docker compose --env-file .env.docker logs --tail=80 app
```

The first build downloads dependencies and compiles the application. Wait for **Docker initialization complete** in the logs and **healthy** in the container status.

Startup prepares SQLite, applies migrations, seeds the four staff accounts and initializes website content. The database and uploads persist across normal stops and rebuilds.

> **Docker already runs the web server.** After `docker compose --env-file .env.docker up -d --build`, open **http://127.0.0.1:8080**. You do not need to run `php artisan serve` or a separate local `npm run dev`; Apache/PHP and the development frontend server run inside Docker.

Check that the database is ready:

```sh
docker compose --env-file .env.docker exec --user www-data app php artisan ccs:check
```

Keep Docker Desktop running. If you use Docker Engine inside WSL, keep a WSL terminal open while working.

## 4. Open and navigate the system

Open **[http://127.0.0.1:8080](http://127.0.0.1:8080)** in your browser.

| Destination          | URL                                                                                 | Access                            |
| -------------------- | ----------------------------------------------------------------------------------- | --------------------------------- |
| College website      | [127.0.0.1:8080](http://127.0.0.1:8080)                                             | Public                            |
| Sign in              | [127.0.0.1:8080/login](http://127.0.0.1:8080/login)                                 | Students and staff                |
| Student registration | [127.0.0.1:8080/register](http://127.0.0.1:8080/register)                           | New students; SMTP setup required |
| Content management   | [127.0.0.1:8080/cp](http://127.0.0.1:8080/cp)                                       | CMS admin                         |
| Administration       | [127.0.0.1:8080/super-admin/dashboard](http://127.0.0.1:8080/super-admin/dashboard) | Super admin                       |
| Fines workspace      | [127.0.0.1:8080/fines](http://127.0.0.1:8080/fines)                                 | Society / homeroom treasurer       |
| Student dashboard    | [127.0.0.1:8080/student/dashboard](http://127.0.0.1:8080/student/dashboard)         | Approved students                 |

Use the website navigation to browse college pages. On mobile, open the header menu. Select **Student portal** to sign in; the system sends you to the workspace allowed by your role.

### Docker development seed credentials

Display the initial credentials that are still valid for your Docker database:

```sh
docker compose --env-file .env.docker exec --user www-data app php docker/credentials.php
```

| Account     | Default email              | Development password                    | Workspace                                             |
| ----------- | -------------------------- | --------------------------------------- | ----------------------------------------------------- |
| CMS admin   | `admin@minsuccs.test`      | `Ccs9!925697fdf4474470710abd568c61e731` | Website content, student approvals and fines          |
| Super admin | `superadmin@minsuccs.test` | `Ccs9!44545f5537f5203ffe592e31d0bf4c39` | Student administration, audit logs and staff accounts |
| Society treasurer | `fines@minsuccs.test`      | `Ccs9!fb47e194dc44c2a3967ff4a33db04eb4` | Fines across all years/sections and own password |
| Homeroom treasurer | `homeroom@minsuccs.test` | `Ccs9!HomeroomDemo2026` | Fines for Third year / F1 only and own password |

**The owner-authorized demo uses these documented demo staff accounts locally and in production.** These values match `.env.docker.example`; existing installations were aligned explicitly for the demo. Later password changes persist: rebuilding, restarting or pushing code does not reset them. Use the credentials command above to check which initial Docker credentials remain valid.

A fresh database includes these four staff accounts. Students register separately. Only the CMS admin can enter `/cp`. The credentials command reports changed or unavailable accounts without resetting passwords.

Local and production use the same versioned database migrations with separate data. In Docker, apply local migrations with `docker compose --env-file .env.docker exec --user www-data app php artisan migrate`; native development uses `php artisan migrate`. Pushing to GitHub `main` automatically tests the application on SQLite and MySQL, backs up production and applies pending production migrations. Running a local migration does not copy local records or change the live database. See [database structure](docs/DATABASE.md) and [deployment operations](docs/HOSTINGER_AUTODEPLOY.md).

### Treasurer accounts and section access

Super admin > Staff accounts creates system accounts, including society and homeroom treasurers. CMS users and treasurers cannot create staff accounts. Super admin > Student approvals retains verified registration approval/rejection; public registration remains student-only with OTP and approval.

Society treasurers manage current fines and view history across all years and sections. Homeroom treasurers use the same lightweight `/fines` workspace, scoped on the server to their assigned year (1–4) and exact student-profile section. Their lists, searches, totals, student choices, history and writes all use that scope. Missing assignments grant no student access. Neither treasurer can access CMS, grades, approvals, audits or staff provisioning. Semester resets remain CMS-admin-only.

Homeroom treasurers select students from a dropdown showing the student number and name for their assigned class only. The selected student remains filled when editing or correcting a validation error. If no students match the class assignment, the form explains why and disables recording; students from other classes are rejected on the server as well.

Existing `fines` accounts migrate to `society_treasurer` without changing passwords, status or fine records. The existing `fines@minsuccs.test` demo therefore remains usable. `CCS_FINES_*` environment keys now seed society treasurers. `CCS_HOMEROOM_*` keys seed the new homeroom account and assignment. Existing accounts are never reset, reactivated or reassigned by seeding. Fresh Docker startup uses the credentials above; existing installations should apply migrations and explicitly run `StaffAccountSeeder` with the new environment values. Local migrations never copy data to production.

No packages, worker processes or copied fine ledgers are added. Fine lists remain paginated and section lookups have a composite year/section index. Production deployment retains its serialized backup/check workflow and verified inactive-release compaction to limit file usage.

### Student registration email setup

The default `MAIL_MAILER=log` does not deliver OTP emails. Configure your SMTP provider's `MAIL_*` values in the private `.env.docker`, then apply them:

```sh
docker compose --env-file .env.docker up -d
```

Students verify their email, wait for admin approval, then sign in. See the [registration guide](docs/REGISTRATION.md) for mail configuration; use `.env.docker` for this Docker setup.

## 5. Daily operation

Run these commands from the same project folder:

| Action                                     | Command                                               |
| ------------------------------------------ | ----------------------------------------------------- |
| Start an existing installation             | `docker compose --env-file .env.docker up -d`         |
| Rebuild after dependency or Docker changes | `docker compose --env-file .env.docker up -d --build` |
| Check container status                     | `docker compose --env-file .env.docker ps`            |
| Follow application logs                    | `docker compose --env-file .env.docker logs -f app`   |
| Restart the application                    | `docker compose --env-file .env.docker restart app`   |
| Stop the system                            | `docker compose --env-file .env.docker stop`          |
| Remove containers while retaining data     | `docker compose --env-file .env.docker down`          |

After starting, open [http://127.0.0.1:8080](http://127.0.0.1:8080). Press **Ctrl+C** to leave the log viewer; the background container keeps running.

Docker automatically loads `compose.override.yaml` for live development. PHP edits apply on the next request; React/CSS edits appear through Vite hot reload. Browse port **8080**; port **5174** serves development assets. Dependency/Dockerfile changes still require a rebuild. Restart the Vite service after frontend dependency changes.

Website content edited through the CMS is saved directly to mounted content files. Use `up -d` after changing `.env.docker`; a restart alone does not apply new environment values.

Keep `-v` out of normal shutdown commands: it deletes the database and storage volumes. To move existing data to another machine, follow [Docker backup and restore](docs/DOCKER.md#move-an-existing-docker-installation-to-another-pc).

## Troubleshooting

| Issue                           | Action                                                                                                                |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Docker cannot connect           | Start Docker Desktop or the Linux Docker service; confirm `docker version` shows Server.                              |
| Port 8080 is occupied           | Set `DOCKER_PORT=8081` and `DOCKER_APP_URL=http://127.0.0.1:8081` in `.env.docker`, run `up -d`, then open port 8081. |
| Container is unhealthy          | Run `docker compose --env-file .env.docker logs --tail=80 app` and inspect the startup error.                         |
| Code changes are missing        | Run `docker compose --env-file .env.docker up -d --build`.                                                            |
| CMS cannot save files           | Check your Linux checkout owner's UID/GID against `.env.docker`, then rebuild.                                        |
| Sign in fails                   | Use the Docker URL and credentials command above. Changed passwords survive restarts and rebuilds.                    |
| Registration cannot send an OTP | Configure SMTP in `.env.docker`, then run `up -d`.                                                                    |
