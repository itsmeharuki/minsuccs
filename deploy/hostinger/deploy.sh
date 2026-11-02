#!/usr/bin/env bash
set -Eeuo pipefail
umask 027
base=${1:?Private application root required}
sha=${2:?Commit SHA required}
expected=${3:?Artifact SHA256 required}
url=${4:?HTTPS site URL required}
php=/opt/alt/php84/usr/bin/php

[[ "$base" =~ ^/home/u337314102/domains/([a-zA-Z0-9.-]+)/ccs-deploy$ ]] || { echo 'Unexpected deployment path.' >&2; exit 1; }
domain=${BASH_REMATCH[1]}
[[ "$sha" =~ ^[0-9a-f]{40}$ && "$expected" =~ ^[0-9a-f]{64}$ ]] || exit 1
[[ "$url" == "https://$domain" || "$url" == "https://www.$domain" ]] || { echo 'Domain and HTTPS URL must agree.' >&2; exit 1; }
site=$(dirname "$base")
[[ -d "$site" && "$(realpath "$site")" == "$site" ]] || exit 1
mkdir -p "$base" "$base/incoming" "$base/releases" "$base/shared" "$base/backups"
chmod 711 "$base"
chmod 700 "$base/incoming" "$base/backups"
exec 9>"$base/deploy.lock"
flock -n 9 || { echo 'Another deployment is running.' >&2; exit 1; }
[[ -x "$php" && -f "$base/shared/.env" ]] || { echo 'Production PHP and shared/.env must be configured first.' >&2; exit 1; }
if [[ -e "$base/current" && ! -L "$base/current" ]]; then echo 'current must be a managed release symlink.' >&2; exit 1; fi
archive="$base/incoming/$sha.tar.gz"
[[ -f "$archive" && ! -L "$archive" ]] || exit 1
actual=$(sha256sum "$archive" | cut -d ' ' -f 1)
[[ "$actual" == "$expected" ]] || { echo 'Artifact checksum mismatch.' >&2; exit 1; }
entries=$(tar -tzf "$archive")
if grep -Eq '(^/|(^|/)\.\.(/|$)|(^|/)\.env($|/)|(^|/)public/hot$)' <<<"$entries"; then echo 'Unsafe archive entry.' >&2; exit 1; fi
if tar -tvzf "$archive" | awk 'substr($1,1,1)=="l" || substr($1,1,1)=="h" {found=1} END {exit !found}'; then echo 'Archive links are not permitted.' >&2; exit 1; fi
stamp="$(date -u +%Y%m%dT%H%M%SZ)-${sha:0:12}-$RANDOM"
release="$base/releases/$stamp"
shared="$base/shared"
public="$site/public_html"
backup="$base/backups/$stamp"
mkdir "$release"
tar -xzf "$archive" --no-same-owner -C "$release"
[[ -f "$release/artisan" && -f "$release/vendor/autoload.php" && -f "$release/public/build/manifest.json" && -f "$release/deploy/hostinger/console.php" ]] || exit 1
[[ "$(cat "$release/deployment-version")" == "$sha" ]] || exit 1
mkdir -p "$public" "$shared/storage/app/private" "$shared/storage/app/public/editorial" "$shared/storage/framework/cache/data" "$shared/storage/framework/sessions" "$shared/storage/framework/views" "$shared/storage/logs"
if [[ ! -d "$shared/content" ]]; then cp -a "$release/content" "$shared/content"; fi
mv "$release/content" "$release/.content-seed"
ln -s "$shared/content" "$release/content"
ln -s "$shared/storage" "$release/storage"
ln -s "$shared/.env" "$release/.env"
cp "$release/deploy/hostinger/console.php" "$base/console.php"
chmod 640 "$base/console.php" "$shared/.env"
artisan() { CCS_DEPLOY_RELEASE="$release" "$php" "$base/console.php" "$@"; }
mode=$("$php" "$release/deploy/hostinger/deployment-mode.php" "$release" "$public")
database_mode=$("$php" "$release/deploy/hostinger/deployment-mode.php" "$release" "$public" database)
[[ "$mode" == public || "$mode" == portal ]] || { echo 'Invalid deployment mode.' >&2; exit 1; }
[[ "$database_mode" == mysql || "$database_mode" == none ]] || { echo 'Invalid database deployment mode.' >&2; exit 1; }
if [[ "$mode" == public && -f "$base/deployment-mode" && "$(cat "$base/deployment-mode")" != public ]]; then
    echo 'A portal deployment cannot be downgraded to public-only without a reviewed migration.' >&2
    exit 1
fi
"$php" "$release/deploy/hostinger/sync-schemas.php" "$release" "$shared" check
"$php" /usr/local/bin/composer --working-dir="$release" check-platform-reqs --no-dev
if [[ -e "$public/storage" || -L "$public/storage" ]]; then
    [[ -L "$public/storage" && "$(realpath "$public/storage")" == "$shared/storage/app/public" ]] || { echo 'Existing public storage needs an explicit media migration.' >&2; exit 1; }
fi
maintenance=0
on_error() {
    status=$?
    if [[ "$maintenance" == 1 ]]; then artisan down --render=errors::503 --retry=60 >/dev/null 2>&1 || true; fi
    echo 'Deployment stopped. Review the failure; database rollback is never automatic.' >&2
    exit "$status"
}
trap on_error ERR
artisan down --render=errors::503 --retry=60
maintenance=1
mkdir -m 700 "$backup"
# Freeze writes before capturing the paired relational/editorial state.
if [[ "$database_mode" == mysql ]]; then
    "$php" "$release/deploy/hostinger/backup-database.php" "$release" "$backup/database.sql.gz" "$public"
    [[ -s "$backup/database.sql.gz" ]] || { echo 'Database backup is missing or empty.' >&2; false; }
    gzip -t "$backup/database.sql.gz"
fi
tar -czf "$backup/shared.tar.gz" -C "$shared" .
tar -czf "$backup/public_html.tar.gz" -C "$site" public_html
chmod 600 "$backup/"*.gz
"$php" "$release/deploy/hostinger/sync-schemas.php" "$release" "$shared" apply
for directory in blueprints fieldsets users forms; do
    if [[ -d "$release/resources/$directory" ]]; then mv "$release/resources/$directory" "$release/.schema-seed-$directory"; fi
    mkdir -p "$shared/resources/$directory"
    ln -s "$shared/resources/$directory" "$release/resources/$directory"
done
# Only public files reach the document root. Mutable content never gets rsync --delete.
rsync -a --chmod=D755,F644 --exclude=index.php --exclude=.htaccess --exclude=hot --exclude=storage "$release/public/" "$public/"
if [[ ! -L "$public/storage" ]]; then ln -s "$shared/storage/app/public" "$public/storage"; fi
artisan config:clear
artisan route:clear
artisan view:clear
artisan event:clear
artisan package:discover --ansi
artisan statamic:install --no-cache-clear
if [[ "$database_mode" == mysql ]]; then
    artisan migrate --force --isolated
    artisan ccs:check
fi
artisan statamic:stache:clear
artisan ccs:initialize-website
# Hostinger's static server needs traversal to approved public media only.
# Private siblings and configuration retain their restrictive permissions.
chmod 711 "$shared" "$shared/storage" "$shared/storage/app"
find "$shared/storage/app/public" -type d -exec chmod 755 {} +
find "$shared/storage/app/public" -type f -exec chmod 644 {} +
artisan config:cache
artisan route:cache
artisan view:cache
# Fresh processes avoid carrying collection objects across the cache reset.
artisan statamic:stache:clear
artisan statamic:stache:warm
cp "$release/deploy/hostinger/index.php" "$base/index-$stamp.tmp"
sed "s|https://ccs.example.edu.ph|$url|g" "$release/deploy/hostinger/public.htaccess" > "$base/htaccess-$stamp.tmp"
chmod 644 "$base/index-$stamp.tmp" "$base/htaccess-$stamp.tmp"
ln -s "$release" "$base/current-$stamp"
mv -Tf "$base/current-$stamp" "$base/current"
mv -f "$base/htaccess-$stamp.tmp" "$public/.htaccess"
mv -f "$base/index-$stamp.tmp" "$public/index.php"
artisan up
curl --fail --silent --show-error --retry 2 --max-time 30 "$url/up" >/dev/null
for path in / /about /programs /faculty /announcements /news /events /gallery /contact /build/manifest.json; do
    curl --fail --silent --show-error --max-time 30 "$url$path" >/dev/null
done
for path in /login /register; do
    status=$(curl --silent --output /dev/null --write-out '%{http_code}' --max-time 30 "$url$path")
    expected_status=200
    if [[ "$mode" == public ]]; then expected_status=503; fi
    [[ "$status" == "$expected_status" ]] || { echo "Portal availability check failed: $path ($status)" >&2; false; }
done
for path in /.env /.git/config /composer.json /content/globals/default/site.yaml; do
    status=$(curl --silent --output /dev/null --write-out '%{http_code}' --max-time 30 "$url$path")
    [[ "$status" == 403 || "$status" == 404 ]] || { echo "Private-path check failed: $path ($status)" >&2; false; }
done
printf '%s\n' "$sha" > "$base/deployed-commit"
printf '%s\n' "$mode" > "$base/deployment-mode"
maintenance=0
trap - ERR
# Compaction takes the same lock independently, after all live checks pass.
flock -u 9
if ! bash "$release/deploy/hostinger/compact-releases.sh" "$base" --apply; then
    echo 'Release compaction needs review; the verified deployment remains active.' >&2
fi

echo "Deployed $sha to $url ($mode mode). Deployment backups are private."
