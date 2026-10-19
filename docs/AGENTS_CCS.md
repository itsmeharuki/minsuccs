# CCS Website — Codex Agent Rules

Before **every** task, read `docs/CCS_WEBSITE_MASTER_SPEC.md` and `docs/DECISIONS.md` (if present). Treat the master specification as the architectural source of truth. Respect the latest explicit project-owner instructions.

## Fixed stack and boundaries
- Laravel **13**, PHP **8.3+**, MySQL **8+**, **Inertia.js 2**, React, TypeScript, Vite, Tailwind CSS.
- Exactly two authenticated application roles: `admin` and `student`. Public visitors are anonymous.
- Academic records (students, enrollments, grades, approvals, audits) remain in Laravel Eloquent/MySQL and **must never be placed in Statamic CMS content**.
- Public/editorial content must be accessed through application-owned interfaces and typed DTOs; no direct Eloquent/Statamic calls in React or public controllers.
- **Future CMS target: Statamic 6**, installed into this same Laravel application in a later, explicitly approved phase. Do not install it now. Preserve compatibility with Statamic 6's current requirement to use **Inertia 2, not Inertia 3**.
- Keep the editorial persistence adapter replaceable and avoid building a large custom CMS/page-builder or duplicating content ownership.
- Reserve future CMS CP routing and review catch-all routes, account mapping, licenses, and deployment before integration.

## Delivery discipline
- Inspect the repository before changes; follow existing conventions, keep controllers thin, and avoid speculative abstractions unrelated to the content boundary.
- For every feature, check role authorization, grade privacy, draft/publication status, data validation, auditability, responsive UI, and tests.
- Use approved MinSU identity assets only; preserve the CCS yellow/orange/green visual direction. Never invent institutional approvals, official grades, or personal data.
- Keep architecture decisions in `docs/DECISIONS.md`; record any CMS-readiness impact and update tests and docs with code changes.
- Before finishing, state files changed, tests run, known issues, and whether the change remains Statamic-ready.
