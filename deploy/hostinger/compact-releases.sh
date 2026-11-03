#!/usr/bin/env bash
set -Eeuo pipefail
umask 077
base=${1:?Private application root required}
mode=${2:---dry-run}
[[ "$base" =~ ^/home/u337314102/domains/[a-zA-Z0-9.-]+/ccs-deploy$ ]] || exit 1
[[ "$mode" == --dry-run || "$mode" == --apply ]] || exit 1
[[ -d "$base" && "$(realpath "$base")" == "$base" ]] || exit 1
[[ -d "$base/releases" && ! -L "$base/releases" ]] || exit 1
exec 8>"$base/deploy.lock"
flock -n 8 || { echo 'Another deployment or compaction is running.' >&2; exit 1; }
current=$(realpath "$base/current")
[[ "$current" == "$base/releases/"* && -f "$current/vendor/autoload.php" ]] || exit 1
[[ -f "$base/deployed-commit" && "$(cat "$current/deployment-version")" == "$(cat "$base/deployed-commit")" ]] || exit 1
previous=
mapfile -t releases <<< "$(find "$base/releases" -mindepth 1 -maxdepth 1 -type d -printf '%f\n' | LC_ALL=C sort -r)"
for name in "${releases[@]}"; do
    [[ "$name" =~ ^[0-9]{8}T[0-9]{6}Z-[0-9a-f]{12}-[0-9]+$ ]] || { echo 'Unexpected release directory.' >&2; exit 1; }
    candidate="$base/releases/$name"
    [[ "$(realpath "$candidate")" == "$candidate" ]] || exit 1
    if [[ "$candidate" == "$current" ]]; then continue; fi
    # Keep an immediately usable previous release; leave newer failed deployments for review.
    if [[ "$name" > "${current##*/}" ]]; then continue; fi
    if [[ -z "$previous" ]]; then previous=$candidate; continue; fi
    echo "Compact inactive release: $name"
    if [[ "$mode" == --dry-run ]]; then continue; fi
    [[ ! -L "$base/release-archives" ]] || exit 1
    mkdir -p "$base/release-archives"
    chmod 700 "$base/release-archives"
    archive="$base/release-archives/$name.tar.gz"
    [[ ! -e "$archive" && ! -L "$archive" && ! -e "$archive.partial" && ! -L "$archive.partial" ]] || { echo 'Archive already exists; inspect before retrying.' >&2; exit 1; }
    # Preserve links without copying shared content, storage, environment or schemas.
    tar -czf "$archive.partial" -C "$base/releases" "$name"
    gzip -t "$archive.partial"
    tar --compare -zf "$archive.partial" -C "$base/releases"
    mv "$archive.partial" "$archive"
    [[ "$(realpath "$base/current")" == "$current" && "$candidate" != "$current" && "$candidate" != "$previous" ]] || exit 1
    # Only archived inactive code is removed; rm does not follow shared-data symlinks.
    rm -rf -- "$candidate"
done
echo "Retained active release: ${current##*/}"
echo "Retained previous release: ${previous##*/}"
