# CCS Website — Codex Agent Rules

Before **every** task, read `docs/CCS_WEBSITE_MASTER_SPEC.md` and `docs/DECISIONS.md` (if present). Treat the master specification as the architectural source of truth. Respect the latest explicit project-owner instructions.

## Fixed stack and boundaries
- Laravel **13**, PHP **8.3+**, MySQL **8+**, **Inertia.js 2**, React, TypeScript, Vite, Tailwind CSS.
- Owner-approved roles (ADR 016/021/060): `student`, `admin`, `super_admin`, `society_treasurer`, `homeroom_treasurer`. Exactly one admin enters Statamic Core; super_admin and treasurers use separate Laravel areas and cannot enter `/cp`. Society treasurers manage fines across all years/sections; homeroom treasurers manage only their assigned year and exact section. Both manage their own password only. Public visitors are anonymous.
- Academic records (students, enrollments, grades, approvals, audits) remain in Laravel Eloquent/MySQL and **must never be placed in Statamic CMS content**.
- ADR 024 permits SQLite for portable Docker development. Keep Docker volumes and generated credentials separate from existing native MySQL data; never run bare PHPUnit against the Docker application database.
- Public/editorial content must be accessed through application-owned interfaces and typed DTOs; no direct Eloquent/Statamic calls in React or public controllers.
- **CMS: Statamic 6 Core**, installed under ADR 015 and restricted to one CMS identity by ADR 021. Preserve native `/cp` for admin and Laravel `/super-admin` for super_admin; do not duplicate the editorial editor. Preserve **Inertia 2, not Inertia 3** compatibility.
- Keep the editorial persistence adapter replaceable and avoid building a large custom CMS/page-builder or duplicating content ownership.
- Keep native `/cp` separate from public/student routes, with the frontend catch-all disabled. Review licensing and hosting before production.

## Delivery discipline
- Inspect the repository before changes; follow existing conventions, keep controllers thin, and avoid speculative abstractions unrelated to the content boundary.
- For every feature, check role authorization, grade privacy, draft/publication status, data validation, auditability, responsive UI, and tests. Public student registration requires email OTP then explicit admin approval; pending/rejected students must never authenticate. Keep unverified drafts out of the admin review queue.
- Use approved MinSU identity assets only; preserve the CCS yellow/orange/green visual direction. Never invent institutional approvals, official grades, or personal data.
- Keep architecture decisions in `docs/DECISIONS.md`; record any CMS-readiness impact and update tests and docs with code changes.
- Before finishing, state files changed, tests run, known issues, and whether the change remains Statamic-ready.
