# Architecture

Public/student: Laravel session/CSRF protection, explicit routes, role middleware, thin controllers, application reader contracts, typed DTOs and Inertia 2 / React.

Admin: shared Laravel login, active-admin gate, native Statamic 6 at `/cp`. No parallel React admin pages remain.

- Academics and identity remain in Eloquent/MySQL: users, students, terms, subjects, offerings, enrollments, grades, revisions and audits. Student grade ownership derives from the authenticated user, with release state/date enforced.
- Editorial content lives in `content/collections`, with blueprints in `resources/blueprints/collections`. StatamicContentReader preserves public URLs and DTOs. Legacy database entries are migration/rollback input only.
- Native CP utilities provide the existing overview, read-only student directory, audit log and password settings. Academic records never become CMS entries or assets.
- CMS permissions derive from the active admin/super_admin application roles. The three roles are student, admin and super_admin (ADR 016). Regular admins have editorial and student-review access; super admins retain system/account/audit access. Login, CSRF, throttling and password rules are shared. Separate Inertia middleware/version handling forces full loads between React and native CP.
- Public branding/assets remain unchanged. CP uses Statamic's interface. Frontend catch-all, impersonation and native frontend identity actions are disabled; the shared application login enforces active/approved status. Legacy admin GET redirects are gated; old write routes are absent.

See ADR 015 and [operations](STATAMIC_MIGRATION.md). Production licensing, hosting and UAT remain outstanding.

Student registration uses encrypted relational drafts and hashed email OTPs. Verification creates inactive pending students; CMS approval activates them. See [registration operations](REGISTRATION.md).
