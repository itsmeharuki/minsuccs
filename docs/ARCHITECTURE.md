# Architecture

Laravel session/CSRF protection → explicit routes → role middleware → thin controllers → application services/readers → Eloquent/MySQL → typed Inertia props → React.

- Academics: `app/Domain/Academics`, relational students/terms/subjects/offerings/enrollments/grades/revisions. No academic CMS access.
- Content: `app/Domain/Content/Contracts`, immutable `ContentData`, `app/Infrastructure/Content/Database`, provider bindings. Public/student controllers import contracts, never the persistence model. Admin editorial service uses the database adapter and transactional audits.
- Auth: active-account checks, role middleware and write authorization, throttled login/password changes, session regeneration/logout invalidation. Role is not mass assignable.
- UI: public institutional layout; separate admin/student portal shell, shared form/table/empty-state components, page imports split by Vite.
- Asset: owner-supplied campus photo at `/assets/images/campus-background.jpg`. Original retained at root. No invented official logo.
- Future CMS: replace content reader bindings, migrate UUID/slugs/assets with parity checks, retain routes and DTO props, reserve `/cp`. Statamic is not installed.

See DECISIONS and IMPLEMENTATION_PLAN for the milestone boundary.
