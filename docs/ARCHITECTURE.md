# Architecture

ADR 029 extends the content boundary with ImageData and SiteContentReader/SiteContentData. Public website identity, homepage/dean/statistics/navigation/footer configuration comes from a native Statamic global set; collections supply images, faculty position and gallery photos through stable DTOs. No CMS objects reach React. See [CMS/public content mapping](WEBSITE_CONTENT.md). Uploaded editorial images use a dedicated public disk, separate from private academic storage and avatars; Docker persists that disk in its storage volume. Later CMS removal must migrate globals and media before replacing the reader binding.

Public/student: Laravel session/CSRF protection, explicit routes, role middleware, thin controllers, application reader contracts, typed DTOs and Inertia 2 / React.

Administration (ADR 021): shared login; the single active admin uses native Statamic Core at `/cp`, while super_admin uses Laravel Blade at `/super-admin`. There is no second editorial editor. The two staff roles cannot enter each other's administration area.

ADR 023 adds Laravel-only `fines` staff at `/fines` with fines CRUD/status updates (no deletion) and own-password settings. It reuses the shared administration Blade shell and fine domain services, with no CMS, grade, directory, approval, audit-log or account-provisioning access. Fine entries remain one relational source visible to admin/super admin and the owning student. The CMS user quota is unaffected.

- Academics and identity remain relational through Eloquent: MySQL for native hosting, SQLite for Docker development (ADR 024). Users, students, terms, subjects, offerings, enrollments, grades, revisions and audits never become CMS content. Student grade ownership derives from the authenticated user, with release state/date enforced.
- Editorial content lives in `content/collections`, with blueprints in `resources/blueprints/collections`. StatamicContentReader preserves public URLs and DTOs. Legacy database entries are migration/rollback input only.
- CP utilities provide overview, directory, approvals, fines and own password. Laravel provides super-admin directory/approvals/fines plus audits and staff accounts. Shared application query/write services enforce the same validation and audits. Academic records never become CMS entries or assets.
- Only admin is a CMS identity; a scoped repository excludes students/super_admin without altering Statamic's licensing checks. A generated database slot enforces one CMS account. Core native super permissions do not confer application super_admin access. Native CMS user/role/group management is blocked. Login, CSRF and password rules remain shared. Full loads separate React/native CP/Blade; CP shared props are cleared on application responses.
- Public branding/assets remain unchanged. CP uses Statamic's interface. Frontend catch-all, impersonation and native frontend identity actions are disabled; the shared application login enforces active/approved status. Legacy admin GET redirects are gated; old write routes are absent.

See ADR 021 and [administration/removal boundaries](ADMINISTRATION.md). Core is the current single-CMS-user edition; live hosting and institutional UAT remain outstanding.

ADR 025 limits the normal CMS workspace to implemented editorial/student tools. The sidebar and overview share `config/ccs_cms.php`; native collection page links use `collections.show`, while entry-list JSON endpoints remain internal. Unused configuration pages return to Overview and their mutations are denied by the application CMS gate. Native entry CRUD, metadata, licensing and single-user Core checks remain intact.

Student registration uses encrypted relational drafts and hashed email OTPs. Verification creates inactive pending students; CMS approval activates them. See [registration operations](REGISTRATION.md).
