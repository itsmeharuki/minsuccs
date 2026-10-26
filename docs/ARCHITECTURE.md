# Architecture

Public/student: Laravel session/CSRF protection, explicit routes, role middleware, thin controllers, application reader contracts, typed DTOs and Inertia 2 / React.

Admin: shared Laravel login, active-admin gate, native Statamic 6 at `/cp`. No parallel React admin pages remain.

- Academics and identity remain in Eloquent/MySQL: users, students, terms, subjects, offerings, enrollments, grades, revisions and audits. Student grade ownership derives from the authenticated user, with release state/date enforced.
- Editorial content lives in `content/collections`, with blueprints in `resources/blueprints/collections`. StatamicContentReader preserves public URLs and DTOs. Legacy database entries are migration/rollback input only.
- Native CP utilities provide the existing overview, read-only student directory, audit log and password settings. Academic records never become CMS entries or assets.
- CMS permissions derive from the active admin role. Exactly admin/student roles remain. Login, CSRF, throttling and password rules are shared. Separate Inertia middleware/version handling forces full loads between React and native CP.
- Public branding/assets remain unchanged. CP uses Statamic's interface. Frontend catch-all, impersonation and separate CMS authentication are disabled. Legacy admin GET redirects are gated; old write routes are absent.

See ADR 015 and [operations](STATAMIC_MIGRATION.md). Production licensing, hosting and UAT remain outstanding.
