# CCS merge handoff

Source branch: `feature/ui-improvements`
Target branch: `main` in `itsmeharuki/minsuccs`

This commit includes the public/student/staff/CMS UI work, faculty hierarchy and portraits layout, supplied campus backgrounds, imported public editorial content, scoped student-payment overview and CSV exports, local startup helper, tests and decision notes. Existing role/access boundaries and academic privacy remain in place.

## Review and merge

- The source branch is local until explicitly pushed. The owner's commit handoff message supplies the exact commit hash; use that hash when coordinating the merge.
- The branch tracks `upstream/feature/ui-improvements`; `origin` is a separate fork. Confirm the remote before publishing a branch or creating a PR.
- The most recent conflict review fetched `main` at `9375b9b0497d2f8b9654585e372d86f12c5f85d6`. A complete local snapshot merged cleanly into that main and the tracked feature branch, with the merged tree identical to the snapshot. Fetch and recheck if main changes before merging.
- All required new source files, CMS entries and bundled campus assets are included. Do not omit the new controllers, report service, React components, Blade partial or CSS.

## Editorial images and deployment

For the existing Hostinger deployment, keep the deployed faculty/officer records and photos as the source of truth. The managed deployment links each release to `ccs-deploy/shared/content` and `ccs-deploy/shared/storage`; it does not replace them with the local preview collections or globals. Only collection/schema definitions are synchronized, with conflicting live schema edits stopping deployment.

**Do not import the local faculty/officer records or extract the media ZIP over the existing live uploads.** Existing photos continue to use their live CMS references. The ZIP is only a backup or a source of missing files for a fresh environment. No faculty/officer re-upload is needed for this UI update.

The initializer only adds absent bundled assets; it preserves existing uploaded bytes, selected photos, faculty records and officer globals. Local Site-global changes such as the new campus selection or dean copy intentionally do not overwrite live settings; apply those specific fields through the live CMS if desired after deployment.

Uploaded media is separate from Git. A companion archive was prepared at:

`storage/framework/testing/ccs-public-media-20261117-commit-handoff.zip`

It contains 54 images referenced by the public CMS entries/globals and a SHA-256 manifest. All archived images were read back and verified against the source hashes. The archive is intentionally ignored and must be handed over separately if the destination lacks these uploads. It contains no database, account credentials, student avatars or environment file.

Preserve the destination's current CMS uploads and database. Extract only missing media paths from the archive into the configured editorial disk (`storage/app/public/editorial` by default); keep newer existing files. The committed CMS entries/globals are local preview/bootstrap content. Keep the managed Hostinger deployment workflow; do not manually copy that preview tree over live shared content.

The two supplied campus PNGs are bundled in `public/assets/images` and copied into the editorial container when missing by:

```sh
php artisan ccs:initialize-website
php artisan statamic:stache:clear
```

Use the project's existing deployment/build process and preserve the public storage link. No password reset, production database migration, data import, push or deployment was performed as part of the commit preparation.

## Completed validation

- Production TypeScript/Vite build, scoped formatting and Git whitespace checks passed after the final application changes.
- Financial reports/CSV regressions: 46 tests, 761 assertions, plus five responsive Edge workflows including filtered real CSV downloads and homeroom scope checks.
- Focused faculty/CMS tests verified the complete eleven-profile hierarchy, hidden drafts, and editable image/thumbnail behavior. The final aerial image regression passed with 48 assertions.
- Public/auth/background and student UI previews covered desktop/tablet/phone widths, complete image framing, content links/search/no-results states and no horizontal overflow.
- Commit preparation checked the intended files for private-key/token patterns; no matches were found. Environment files, runtime database/uploads, build output and generated test artifacts remain excluded.

Physical devices, Safari and production acceptance were not exercised. Detailed prior changes and validation are recorded in `docs/DECISIONS.md`.
