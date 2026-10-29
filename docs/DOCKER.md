# Docker development and team setup

## Live development update (2026-10-29)

Compose now automatically loads `compose.override.yaml`: PHP application source is bind-mounted and a Node 22 Vite service watches frontend edits using polling for Windows/WSL. Browse port 8080; port 5174 serves development assets/HMR. PHP edits apply on the next request; React/CSS edits reload automatically. Vite dependencies and its hot-file marker use separate named volumes. Application database/storage volumes remain unchanged.

Run `docker compose --env-file .env.docker up -d` to enable live development on existing installations. Dependency/Dockerfile changes still require rebuilding; restart Vite after frontend dependency changes. This supersedes the older no-hot-reload statements below. For the image-only runtime, explicitly use `docker compose -f compose.yaml --env-file .env.docker up -d --build`.

This setup runs Apache, PHP 8.4, Composer's locked Laravel/Statamic packages, and the built React frontend. Node 22 builds assets inside Docker. SQLite stores application identities and academic records; Statamic retains file-based editorial ownership. No local PHP, Composer, Node or MySQL installation is required.

## Windows with WSL 2

Use a supported Windows release, enable BIOS/UEFI virtualization, and install current WSL and Docker Desktop. In an administrator PowerShell terminal:

```powershell
wsl --install -d Ubuntu
wsl --update
wsl --set-default-version 2
wsl --version
wsl --list --verbose
```

Restart if requested and finish creating the Linux user. If Kali is already installed as WSL 2, keep that distribution; Ubuntu is optional. Download the current stable installer from [Docker Desktop for Windows](https://docs.docker.com/desktop/setup/install/windows-install/). Start Desktop, use its WSL 2 engine and enable your distribution under **Settings → Resources → WSL Integration**. Use Linux containers. Test with `docker version`, `docker compose version` and `docker run --rm hello-world`.

Choose one engine for a WSL distribution: Docker Desktop integration or Docker Engine installed inside Linux. Avoid running both there. See [Docker's WSL instructions](https://docs.docker.com/desktop/features/wsl/).

Clone into the Linux home directory for faster filesystem access:

```bash
mkdir -p ~/projects
cd ~/projects
git clone <repository-url> minsuccs
cd minsuccs
```

For the existing Windows checkout, this also works from the integrated WSL terminal:

```bash
cd /mnt/c/Users/escar/Music/minsuccs
```

## Kali Linux: native Docker Engine

For a new installation without a conflicting Docker/containerd installation:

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

Log out/in, then run `docker version`, `docker compose version`, and `docker run --rm hello-world`. Docker-group membership grants host administrator-level capabilities. The Debian `trixie` repository follows the current [Kali Docker guidance](https://www.kali.org/docs/containers/installing-docker-on-kali/); the [Docker Debian installation guide](https://docs.docker.com/engine/install/debian/) covers conflicting packages and updates. Do not use `kali-rolling` as the Docker repository suite. An existing working engine can be kept; check Compose availability before changing packages.

For Kali **inside WSL** using native Engine, systemd must be enabled in `/etc/wsl.conf`:

```ini
[boot]
systemd=true
```

Preserve any existing sections. Run `wsl --shutdown` from Windows after saving, reopen Kali, and start Docker with `sudo systemctl start docker`. Skip native Engine installation when using Docker Desktop integration.

With native Engine in WSL, keep a Kali terminal open while developing: systemd services alone do not keep WSL running. You can run the project with `docker compose --env-file .env.docker up` in that terminal and use another terminal for CLI commands. Docker Desktop manages its own background engine instead.

## First project startup

Run from the repository root. Linux/WSL/Kali:

```bash
cp .env.docker.example .env.docker
id -u
id -g
```

Set `DOCKER_UID` and `DOCKER_GID` in `.env.docker` to those numeric values so CMS edits have the same owner as your Linux checkout. Defaults are 1000. In Windows PowerShell, copy with:

```powershell
Copy-Item .env.docker.example .env.docker
```

Keep `.env.docker` on later runs. The example contains the local development seed credentials listed in [README](../README.md#docker-development-seed-credentials). These apply only during initial bootstrap. Replace them before first startup for private passwords, or leave passwords blank to generate unique values. Start:

```bash
docker compose --env-file .env.docker up -d --build
docker compose --env-file .env.docker ps
docker compose --env-file .env.docker logs --tail=80 app
docker compose --env-file .env.docker exec --user www-data app php docker/credentials.php
docker compose --env-file .env.docker exec --user www-data app php artisan ccs:check
```

Open <http://127.0.0.1:8080/login>. Exactly three staff accounts are seeded on a fresh database:

| Role | Initial email | Destination |
| --- | --- | --- |
| CMS admin | `admin@minsuccs.test` | `/cp` |
| Fines staff | `fines@minsuccs.test` | `/fines` |
| Super admin | `superadmin@minsuccs.test` | `/super-admin/dashboard` |

Fresh installations using the unchanged example seed the same development passwords documented in README; native MySQL credentials remain separate. No students, grades, fines, sample news or demo events are seeded. Existing tracked CMS configuration/content is mounted from the checkout. One CMS admin remains enforced; Pro is disabled. The credentials command checks the private bootstrap passwords against the current database, prints only valid ones, and exits nonzero for changed, disabled or missing accounts. It does not reset any password. Existing installations retain their original passwords even after editing environment values, rebuilding or reseeding. Use current passwords after changing them in account settings. Never delete volumes to repair a login.

Startup applies **all existing migrations**, checks schema readiness, seeds staff idempotently and warms Stache. It never runs `migrate:fresh` or imports a host database. Restarting preserves accounts/passwords and subsequent student data. Apache exposes only `public/`. SQLite uses local Linux Docker storage, WAL, foreign keys and a five-second busy timeout. This is a single-app development setup; production shared hosting retains its separate MySQL deployment guide.

Startup also initializes the CMS-backed website: supplied identity images are copied into the persistent editorial image disk, and old public page copy is moved into Pages once without replacing existing entries. Website settings/globals and entries remain in the `content/` bind mount; uploaded images/metadata are in the storage volume. Move or back up these together. Edit dean/homepage/identity/footer content in **Website settings**; see [website content operations](WEBSITE_CONTENT.md).

Compose uses `SESSION_COOKIE=minsuccs-docker-session` to keep Docker and native PHP sessions separate when both run on 127.0.0.1. Apply Compose updates with `docker compose --env-file .env.docker up -d`, then sign in again. Docker uses port 8080 by default; native PHP uses port 8000 with its own database passwords.

## Daily development and collaboration

Each teammate clones the same repository and branch, creates a private `.env.docker`, and runs the startup commands. Share source and both lock files through Git. Each developer has an independent SQLite database. The unchanged example uses the documented development passwords; custom/blank seed values use installation-specific credentials; do not share volumes as a concurrent database or commit `.env*`, credentials, database files, uploads or backups.

```bash
git switch -c feature/your-change
# Edit application source, then rebuild the image to apply PHP/React changes.
docker compose --env-file .env.docker up -d --build
docker compose --env-file .env.docker exec --user www-data app php artisan ccs:check
# Review your own source changes, stage intended files, commit and open a PR.
git diff
```

The app runs the code and built assets in its image. PHP/React edits require rebuilding; this Compose file does not run a Vite hot-reload server. CMS changes to `content/`, `resources/blueprints/`, `resources/users/`, `resources/fieldsets/` and `resources/forms/` appear directly in the checkout through bind mounts. Review those diffs before committing; coordinate edits to the same CMS entry. Do not overwrite a teammate's local CMS edits when pulling. Uploaded avatars/media stay in the private Docker storage volume, outside Git.

After pulling a teammate's changes:

```bash
git pull --ff-only
docker compose --env-file .env.docker up -d --build
docker compose --env-file .env.docker exec --user www-data app php artisan ccs:check
```

`composer install` and `npm ci` use committed locks during build. Do not run `composer update` or delete a lock file to repair installation. Dependency upgrades require reviewing lock changes and tests. The CMS libraries and prebuilt native CP assets are installed inside the image; teammates do not install Statamic separately.

Always use `--user www-data` for app CLI commands to avoid root-owned cache/log files. To stop/start without deleting data:

```bash
docker compose --env-file .env.docker stop
docker compose --env-file .env.docker start
# Remove containers/network while keeping persistent volumes:
docker compose --env-file .env.docker down
docker compose --env-file .env.docker up -d
```

`down -v` deletes the SQLite database and application storage, including keys/passwords/uploads. It is not a normal update command. To try a separate clean installation, use a separate checkout and a different Compose project name (`-p minsuccs-sandbox`) and port.

## Tests and first-run verification

Run the fresh-install check before adding student data or changing staff passwords:

```bash
docker compose --env-file .env.docker exec --user www-data app php docker/verify.php
```

The backend suite must override Docker's database/session environment so PHPUnit uses isolated memory storage:

```bash
docker compose --env-file .env.docker exec --user www-data app sh docker/test.sh
```

Do not run bare PHPUnit inside the app container: shell environment variables take precedence over PHPUnit's non-forced defaults. The wrapper also clears Docker's staff bootstrap variables so tests cannot accidentally seed the installation identities. Browser testing remains documented in the main README and uses its separate guarded fixture; Chromium is not installed in this Apache runtime image.

## Move an existing Docker installation to another PC

A new clone plus startup creates a clean staff-only database. To retain your existing Docker accounts, key, students and uploads, stop writes and export **both** volumes together. Keep backups private. Linux/WSL/Kali:

```bash
mkdir -p docker-backups
docker compose --env-file .env.docker stop
docker compose --env-file .env.docker run --rm --no-deps --entrypoint tar -v "$(pwd)/docker-backups:/backup" app -czf /backup/ccs-state.tar.gz -C /var/www/html database/runtime storage
tar -czf docker-backups/ccs-editorial.tar.gz content resources/blueprints resources/users resources/fieldsets resources/forms
docker compose --env-file .env.docker start
```

The state archive includes the SQLite WAL files, uploads, encryption key and bootstrap credentials. Both volumes must be captured while the app is stopped. Store the archive encrypted using your team's approved backup tool; never upload it to Git. Record the Git commit used for the backup.

On the new machine, check out that commit, configure `.env.docker`, build the image, and restore into **new empty project volumes** before first startup:

```bash
docker compose --env-file .env.docker build
docker compose --env-file .env.docker run --rm --no-deps --entrypoint tar -v "$(pwd)/docker-backups:/backup:ro" app -xzf /backup/ccs-state.tar.gz -C /var/www/html
docker compose --env-file .env.docker run --rm --no-deps --entrypoint sh app -c 'chown -R www-data:www-data /var/www/html/storage /var/www/html/database/runtime'
tar -xzf docker-backups/ccs-editorial.tar.gz
docker compose --env-file .env.docker up -d
docker compose --env-file .env.docker exec --user www-data app php artisan ccs:check
```

Restore source archives only into the intended checkout and only when it has no uncommitted editorial work. Keep the original app key. The ownership command adjusts only the two named volumes to the image's www-data UID/GID. For Windows backup/restore, run these commands inside the integrated WSL distribution to avoid PowerShell binary redirection differences.

## Troubleshooting

| Problem | Action |
| --- | --- |
| Cannot connect to Docker | Start Desktop or native Docker; verify `docker version` shows Server. Check the chosen WSL integration. |
| Compose missing | Install `docker-compose-plugin` from the Docker repository, or update Desktop. Use `docker compose`, not legacy `docker-compose`. |
| Port 8080 busy | Set `DOCKER_PORT=8081` and `DOCKER_APP_URL=http://127.0.0.1:8081` in `.env.docker`; recreate with `up -d`. Keep `--env-file .env.docker` on commands. |
| Content permission denied | Match build UID/GID to your Linux checkout owner, then rebuild. Do not use chmod 777. Inspect host ownership for CMS bind mounts. |
| Unhealthy / startup exits | Read Compose logs. Startup deliberately stops on migration, schema, seed or Stache errors. Do not reset the database. |
| CMS missing styles | Rebuild the image; Composer publishes native Statamic assets during image build. |
| Code change not showing | Rebuild with `up -d --build`; use `--no-cache` only when diagnosing a build cache issue. |
| OTP unavailable | Default mail is log, which intentionally blocks registration. Configure approved SMTP in `.env.docker`, then recreate the app. |
| Host MySQL data absent | Docker uses a new SQLite database by design. No existing host database is copied or converted. |
| Existing SQLite without its app key | Restore the matching storage-volume backup. Bootstrap refuses to generate a replacement key for existing database contents. |

Current platform installation guidance was checked against the linked official Docker, Microsoft and Kali documentation on 2026-10-28. Package repositories supply stable updates; application versions remain controlled by the lock files.
