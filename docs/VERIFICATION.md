# Verification — 2026-10-19

Read both supplied documents in full: AGENTS_CCS.md and CCS_WEBSITE_MASTER_SPEC.md. Initial workspace contained only those documents and background.jpg. The Laravel application was installed directly at repository root and the source documents/image were retained.

## Results

- `npm run build`: PASS, strict TypeScript check and Vite production build with split page imports.
- `php artisan test --compact`: **19 passed, 202 assertions**, isolated in-memory SQLite.
- Same suite with DB_CONNECTION=mysql and DB_DATABASE=minsuccs_testing: **19 passed, 202 assertions**, local MySQL 9.7.
- `npx playwright test`: **44 passed, 1 intentionally skipped**, Chromium at 1440×1000, 390×844, 320×740. Desktop skips the mobile-menu-specific case.
- `php vendor/bin/pint --test`: PASS.
- `composer validate --no-check-publish`: PASS.
- `composer check-platform-reqs`: PASS on PHP 8.4.23.
- All four application/infrastructure migrations applied to local MySQL database minsuccs.
- Campus asset SHA-256 equals the supplied original. Copy is public/assets/images/campus-background.jpg.
- Final application database check: users=0, editorial_records=0, grades=0. Synthetic browser fixtures exist only in the ignored browser testing database.

Installed framework versions: Laravel 13.37.0; inertia-laravel 2.0.28; @inertiajs/react 2.3.29; React 19.3.1; TypeScript 5.9.3. Both Inertia packages remain constrained to major 2. Statamic is absent.

## Coverage

Public routes, source photo placement, search/publication filtering, hidden content direct URLs, public/student audience separation, cross-role and inactive-account rejection, student ownership and draft/future grade privacy, read-only grades, profile ownership, private no-store/noindex headers, encrypted portal history and logout history-key clearing, login/logout, current-password validation, throttling, editorial create/update/schedule/archive/audits, slug/date/audience/event validation, wrong-collection protection, upcoming-event filtering, publication timezone normalization, account provisioning.

Browser coverage: all public pages render without JavaScript exceptions or horizontal overflow; desktop/mobile screenshots; mobile public navigation; student login, all supported portal views, grade empty state, role rejection and logout; administrator draft creation, explicit publication confirmation, students-only visibility and audit appearance. Sidebar keyboard focus handling and responsive layouts were reviewed. This is not a complete accessibility audit or a physical-device test.

Screenshots are under docs/screenshots (home, login, student, admin across three sizes). Portal screenshots show clearly synthetic test accounts. Local public screenshots may be refreshed against the empty application database after image decoding to avoid transient progressive-JPEG capture artifacts.

## Remaining limitations

See IMPLEMENTATION_PLAN.md for unimplemented academic writes/imports/publication/corrections, roster management, media uploads, recovery/email, verified institutional content and production acceptance. No real records, official seal, invented program list, faculty data or contacts were populated. Original campus JPEG is retained at its supplied resolution; responsive image optimization is a future performance improvement.

Local tests do not establish production hosting compatibility, university academic authorization, privacy compliance, backup restoration or real user acceptance. No production deployment was performed. The extra local QA server was stopped after verification. Start the app with php artisan serve, or composer run dev for frontend development.

Content remains Statamic-ready through application-owned reader contracts, immutable DTOs and a replaceable database adapter. Future installation, license/hosting review, migrations/parity, CP access and rollout remain separately approved work.
