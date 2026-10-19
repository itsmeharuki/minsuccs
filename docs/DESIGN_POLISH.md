# Identity and background refinement — 2026-10-19

Owner requested a background treatment inspired by [the MinSU enrollment site](https://mbc.enrollment.minsu.edu.ph/) and provided school/department logos. The reference was inspected in a browser after its image assets decoded: a green campus backdrop with a light translucent sign-in surface. Only that visual direction is used; the existing owner-supplied campus photograph remains the background.

Changes:

- Shared Brand now displays the original school seal and department logo. Header/footer/login/portal/error-page identities use the same component. Compact portal branding keeps the navigation usable on narrow screens. Dark surfaces give the original logos neutral white backing to keep their black details readable.
- Homepage hero uses a deeper green photo tint with the existing yellow accent and readable foreground content.
- Login uses a full campus background, green overlay, and a light translucent card with a yellow top accent. On mobile the same photograph remains visible around the card and both logos appear inside it.
- School seal replaces the provisional text favicon. Original filenames, transparency, colors and aspect ratios remain intact.
- Responsive header prioritizes the logo pair and menu on small screens. Student portal access remains available in the mobile menu.

Affected source: PublicLayout.tsx, PortalLayout.tsx, Home.tsx, Login.tsx, app.css, app.blade.php. Existing browser checks also verify that the visible identity images load; screenshots wait for photo decoding.

This is presentation-only. No database changes, authentication/role changes, grade changes, CMS dependencies or new workflows. Remains Statamic-ready. See VERIFICATION.md for original foundation coverage; this refinement's checks are recorded below after execution.

## Refinement verification

- Production build and TypeScript: PASS.
- Backend regression suite: 19 passed, 202 assertions (SQLite).
- Browser regression suite: 44 passed, 1 intentionally skipped (desktop skips mobile menu). Includes 1440, 390, and 320 pixel viewports, loaded-logo checks, login/logout, portal layouts and editorial publication.
- Additional homepage/login overflow checks: PASS at 400, 600, 768, 820, 1024, and 1280 pixels.
- Visually reviewed homepage, desktop/mobile login and portal branding. Screenshots updated under docs/screenshots.
- No new functional issues observed in these checks. No schema or academic/CMS behavior changed; Statamic readiness preserved.

## Continuous background and plain copy

Owner requested orange/yellow as the dominant department colors and the campus background behind all sections. `department-theme.css` now supplies one fixed photo layer for public pages, login and portal. Sections use translucent warm surfaces; forms and tables keep a denser light backing. Green photo overlays were removed from Home and Login. The supplied logos remain unchanged.

Removed generic slogans from the homepage, footer, login, information pages and portal. Headings and buttons now describe the page or action directly. Existing content records, validation messages and grade privacy instructions are preserved.

Checks: TypeScript/production build passed; 44 browser checks passed, 1 desktop-only mobile-menu case skipped. Verified 1440/390/320 layouts and scrolled desktop captures of announcements and news. The background remains fixed behind later sections when scrolling; full-page screenshots can show the fixed layer only in their initial viewport, so `home-updates-desktop.png` and `home-news-desktop.png` capture later sections separately. Public campus image resolves successfully at runtime from its existing asset URL. No new functional issues observed; Statamic readiness is unchanged.

## Latest layout: CCS identity and light three-color banners

- Shared branding now makes the department logo and College of Computer Studies name primary; the university seal/name are secondary. Header, footer, portal sidebar, homepage hero and favicon reflect that hierarchy. Supplied images are displayed intact.
- About uses semi-transparent orange/yellow/green color bands over a solid white base, with no campus photograph. Page headings, program banner, student portal banner and grade-summary banner share the three-color treatment. No dark photo overlay.
- Login is one joined panel inspired by the supplied MinSU enrollment reference: large department logo and college name on one side; sign-in form on the other. Mobile has a compact department identity header above the form.
- Decorative public icons, repeated arrows, empty-state illustrations, code artwork, dashboard stat icons and login lock artwork were removed. Functional menu, sidebar navigation, password visibility, search, pagination and edit controls remain.
- Updated source: department-theme.css; PublicLayout, Home, Information, Login, student Portal, admin Console, shared UI components; app.blade.php favicon. Decisions recorded in ADRs 009–010.
- Validation: TypeScript/production build PASS; 44 browser checks PASS, 1 intentional desktop/mobile-menu skip. Manual 1440/390/320 homepage, About and login captures show no horizontal overflow. Intermediate-width results checked separately. Screenshots refreshed under docs/screenshots.
- No new functional issues found in these checks. No database/auth/grade/content-contract changes. Statamic readiness preserved.

## Minimal shadcn/ui redesign — 2026-10-19

See ADR 011. All pages and both layouts were rebuilt on shadcn/ui primitives with one token sheet. Homepage: full-width campus hero with light wash, divided quick links, rule-separated update lists with event date blocks. Sign-in: photo identity panel on desktop, compact identity header on mobile. Portal: fixed sidebar on desktop (≥1024px), Sheet drawer below; grades table stacks into a list on phones.

Validation: TypeScript/production build PASS; PHPUnit 19 passed, 202 assertions; Playwright 44 passed, 1 intentional desktop skip (1440/390/320). A 320px overflow in the homepage section headings was found by the suite and fixed. Screenshots in docs/screenshots refreshed and reviewed. The homepage browser check now asserts the optimized hero image loads instead of the removed `body::before` background.
