# Administration and CMS boundary

## Current access

| Role | Login destination | Allowed administration |
| --- | --- | --- |
| student | /student/dashboard | Own approved portal, released grades and own fines |
| admin | /cp → /cp/utilities/college-overview | One Statamic Core account: editorial collections, directory, approvals, fines and own password |
| super_admin | /super-admin/dashboard | Laravel overview, directory, approvals, fines, audit log, staff accounts and own password |
| fines | /fines | Laravel fines list/search/create/update, paid/waived/unpaid status and own password only |

All use `/login` and the same Laravel session. A super admin is not a Statamic user and cannot open CMS routes or publish through a second editor. A CMS admin cannot enter the Laravel super-admin area or create/promote staff through native CMS account tools. Core's one administrator has native super permissions inside Statamic only; this never grants the application super_admin role.

Statamic Pro is disabled. The CMS repository's query/find/all/email/current-user operations expose only role=admin, while application students and super admins remain Laravel identities. The original Statamic user-count/license middleware is intact; no limit is patched or bypassed. `users.cms_admin_slot` is a generated unique slot that prevents a second CMS account, including inactive administrators. Disable/reactivate an existing account rather than creating another to work around this quota. Changing that existing identity requires a deliberate future account-management action; the seeder will not overwrite it.

Fines staff are also Laravel-only users, excluded from CMS lookup/count and denied `/cp`, `/super-admin`, `/student`, grade access, registration approvals, the full audit log and staff account creation. Their Laravel workspace exposes only student names/numbers needed to record fines. Admin/super-admin interfaces and owning students read those same fine rows; staff notes stay private from students.

### Fines workspace

`/fines` shows college-wide outstanding balance, students with unpaid fines and collected totals. Search and status filters narrow the record list, not these totals. The main page shows records only; mobile shows complete record cards with visible status and Edit actions. **Record a fine** opens a modal and focuses the student-number field. **Edit** opens the existing record in the same modal layout. Account settings show an account summary with **Change password** opening a separate password modal.

The white modal uses a dark CCS-green backdrop, yellow accent and green actions. Keyboard focus stays inside while open; Escape, Cancel, Close or a backdrop click dismisses it and restores focus to the opener. Closing preserves the list's search/status/page context. Invalid submissions reopen the modal with retained fine fields and linked errors. The form confirms a matching student's name, pairs amount/date inputs, and reveals settlement details for Paid/Waived. Without JavaScript, the create/edit/password links render an open dialog with normal server forms and navigation-based Close/Cancel. Create/update actions, private notes and password changes retain their existing shared forms/services; no separate financial data source or CMS identity is introduced.

Role-specific styling and small form enhancements are in `public/assets/css/fines-portal.css` and `public/assets/js/fines-portal.js`. They load only in the fines area. After updating a Docker checkout, rebuild with `docker compose --env-file .env.docker up -d --build` to serve the updated templates/assets.

Historical migrations may have promoted earlier full-access admins to super_admin. Those accounts now use the Laravel destination. No existing account is automatically demoted or deleted. If more than one role=admin exists when deploying this change, the new migration stops with an explanatory error; reconcile the approved CMS identity before continuing.

## CMS navigation and configuration

The CMS sidebar contains **Overview**, seven **Website content** sections, three **Student records** tools and **Account settings**. `config/ccs_cms.php` supplies labels and descriptions for both navigation and overview links. Content links use native `collections.show` pages; `/collections/{handle}/entries` is the JSON listing endpoint and must not be used as a page link.

Overview shows pending reviews, student count and content drafts, followed by content/student links. Recently edited entries appear only when available. Financial totals remain on Student fines; development/hosting notes stay in documentation.

Unused schema, navigation, taxonomy, asset-container, globals, form-builder, updater, add-on, site and advanced navigation-preference screens are outside this workspace. Old GET links return to Overview; matching writes are denied. Native field metadata and updater-count requests remain available for the CP runtime. Native collection/entry editors, personal preferences and licensing access remain intact. Schema/configuration changes use reviewed project files; this does not enable Statamic Pro, alter native licensing middleware, create extra CMS identities or replace its editorial editor.

For Docker, rebuild after pulling these changes. The same Laravel administration services still own approvals, students, fines and passwords. Existing super-admin/fines role restrictions remain enforced.

## Staff seeding

Configure real approved identities and distinct strong passwords in private `.env`:

```dotenv
STATAMIC_PRO_ENABLED=false
CCS_CMS_ADMIN_NAME="CCS CMS"
CCS_CMS_ADMIN_EMAIL="your-cms-email@example.edu.ph"
CCS_CMS_ADMIN_PASSWORD="your-strong-password"
CCS_SUPER_ADMIN_NAME="CCS Administration"
CCS_SUPER_ADMIN_EMAIL="your-super-admin-email@example.edu.ph"
CCS_SUPER_ADMIN_PASSWORD="a-different-strong-password"
# Optional dedicated fines staff account
CCS_FINES_NAME="CCS Fines"
CCS_FINES_EMAIL="your-fines-email@example.edu.ph"
CCS_FINES_PASSWORD="another-strong-password"
```

Replace all example values. Passwords require at least 12 characters with uppercase, lowercase and a number. Neither the source nor the application database contains invented default staff credentials.

```powershell
php artisan migrate
php artisan ccs:check
php artisan config:clear
php artisan db:seed --class=StaffAccountSeeder
```

Use `--force` only on the approved production target after backup. Seed behavior:

Apply **all** pending migrations before seeding or opening dashboards; migrating only the newest file can leave older feature tables missing. `ccs:check` is read-only and fails for pending migrations or missing required module tables/columns. Staff provisioning and trusted CLI account creation also refuse incomplete schema. It does not reset passwords, refresh tables or repair the schema automatically.

- No email/password configuration: skip that role, creating nothing.
- Matching email and role already exist: leave password and active status unchanged.
- Email belongs to a different role, invalid credentials or occupied CMS slot: fail instead of replacing an identity.
- Successful creation writes an audit through ProvisionStaffAccount. The same service handles Laravel staff creation and trusted CLI staff provisioning.

Remove bootstrap passwords from `.env` once seeded and rebuild production config cache. Keep an approved credential record outside Git. Do not expect rerunning the seed to recover or reset a password. Account recovery needs an explicit operator workflow.

After login, the single CMS admin uses `/cp`; the Laravel super admin uses `/super-admin/dashboard`. Accounts can also be provisioned interactively by a trusted operator with `php artisan ccs:create-account`; that path enforces the same one-admin quota. No staff creation takes place inside the CMS. Laravel's Staff accounts form can add Laravel staff and, only when the slot is empty, the one CMS account.

The super-admin menu is **Staff accounts**. Choose **Fines staff — Laravel** to provision another authorized fines operator. The CLI offers the `fines` role, and StaffAccountSeeder accepts CCS_FINES_* configuration. Existing seeded passwords are never overwritten. Fines-role accounts do not occupy the CMS slot.

## Using the fines staff account

1. Sign in at `/login`; the destination is `/fines`.
2. Enter an existing student number, violation/reason, amount and issue date, then select **Record fine**. Unknown student numbers are rejected; the module does not invent a student or create a second balance store.
3. Use search/status filters to find records. Select **Edit** to correct a record or mark it paid/waived; receipt/reference and settlement date follow the shared validation. Reopening unpaid clears settlement metadata.
4. Every creation/update records the authenticated actor in the same transaction. There is no Delete action; waive a cancelled fine.
5. Admin sees the entry at **CMS → Student records → Student fines**; super admin sees it at **Laravel → Student fines**. Students see only their own charges in `/student/fines`. No additional publication step is required.
6. **Account settings** at `/fines/settings` changes only the operator's password.

## Shared operations

The Laravel super-admin area is server-rendered Blade and does not embed native CP pages. Student directory, approval, fine and password views are application-owned partials in `resources/views/administration`; each presenter supplies its route resolver. CMS-only overview code stays in the Statamic provider.

- `AdministrationQueries`: relational overview, directory, verified registration list, staff list and audits; no Statamic imports.
- `ReviewStudentRegistration`: locked review, activation/rejection and audit transaction shared by both administrative presenters.
- `SaveFine` and `FineReports`: relational fine writes, validations and summaries shared by both presenters.
- `ProvisionStaffAccount`: validated staff creation, one-CMS-account enforcement and audit.
- Existing student grade services still derive ownership from the authenticated student. Neither staff surface impersonates students or adds grade entry/import.

Browser transitions between React, native CP and Blade use full page loads where needed. Native CP Inertia props are cleared on application requests so they cannot leak into public/student pages or depend on a nonexistent CMS identity.

## Preparing for later Statamic removal

Statamic remains installed for this task. The change does not build a second editorial editor or claim that a configuration toggle migrates current CMS content.

Public controllers consume application-owned PageReader, AnnouncementReader, EventReader, NewsReader and MediaUrlResolver contracts, returning the existing typed DTOs. `ContentServiceProvider` selects their implementation. Editorial ownership stays outside academic/identity services; User no longer imports Statamic or exposes a CMS conversion method.

For a later approved removal:

1. Freeze editorial writes and back up current content, schemas, assets, database and matching source/vendor release.
2. Export current CMS entries into the intended Laravel editorial schema, preserving UUIDs, slugs, plain-text bodies, published/archive state, release/expiry, audience and event metadata. Validate assets and collisions, then compare public and student visibility. Existing legacy tables are an old snapshot, not a copy of later CMS edits.
3. Implement and verify Laravel editorial write workflows and audits behind application contracts. Keep one authoritative write source; do not dual-write or silently expose drafts.
4. Switch the reader binding only after importing current data and proving URL/DTO/visibility parity. Merely setting CCS_CONTENT_DRIVER=database exposes the legacy snapshot and can lose visibility of newer CMS edits.
5. Remove the Statamic provider, adapters, CP routes/middleware/config, native asset-publication Composer hooks and package only after the replacement is operational. Update the admin home destination. Preserve shared application views/CSS, Laravel roles, identity and academic records.
6. Re-run authentication, grade/fine ownership, OTP/approval, publication boundaries, account quotas, audit and deployment checks. Decide any future multi-admin policy explicitly; do not silently drop the current quota.

The Laravel super-admin area and relational services already use application routes and services, so this later editorial migration does not require rebuilding student registration, approvals, fines or the super-admin screens.

## Closing a fines semester

1. Sign in as the CMS admin and open **Student fines > Reset semester fines**. This operation is unavailable to fines staff and super admins.
2. Review the college-wide current record count, total amount and unpaid amount. Search/status filters never limit a reset.
3. Enter the academic year being closed (consecutive YYYY-YYYY), semester and reason. Choose **Archive all** to move all current fines to history and start balances at zero, or **Carry unpaid** to archive only paid/waived fines and leave unpaid charges current. There is no preselected policy.
4. Enter your current password and type **RESET**, then confirm. Review expires in ten minutes; changed fine records require a fresh review. Each academic-year/semester pair can close once. Reset is manual, with no scheduler or automatic semester boundary.
5. Students open **My fines > Previous semesters** to view their own archived records and filter by semester. Staff have a read-only **Previous semesters** view. Current summaries exclude archived fines. Archiving never deletes a charge or changes its original paid/unpaid/waived status. Archived records cannot be edited; carried unpaid charges remain editable.

The reset is transactional and audited. Apply the additive semester-history migration during deployment (`php artisan migrate --force`). Existing fines remain current until an admin explicitly confirms a reset. No existing application fines were reset during implementation; reset tests use isolated synthetic data.
