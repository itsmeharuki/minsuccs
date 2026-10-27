# Security status

Implemented: shared Laravel authentication, CSRF protection, active/approved student login gates, admin/super-admin permissions, throttled registration/login/password actions, session regeneration/logout invalidation, encrypted private Inertia history, and no-store/noindex responses for protected data.

Student registration uses encrypted, session-bound drafts and hashed email OTPs with expiry, attempt limits, resend cooldown, per-email/IP quotas and a honeypot. No unverified drafts enter the administrative queue. Email verification creates an inactive pending student; only an active admin/super admin can approve or reject. Reviews are audited and transactional. Log/array/fallback delivery is rejected outside testing. Native Statamic frontend identity endpoints are blocked so they cannot bypass application registration/login rules.

Student grades remain owner-scoped and released-only in relational queries. Pending/rejected/inactive students cannot authenticate or read the portal even if an active flag alone is changed. Admin accounts cannot impersonate students. Public registration cannot assign account roles or approval flags. Regular admins cannot create staff, change permissions or read the full audit log; super admins retain full CMS/system access. Stored CMS super/group flags do not grant application access.

Academic records, approval history and registration drafts never become CMS entries/assets. Plain text is sanitized before validation; Blade administrative data is escaped and excluded from Vue template compilation. Static public storage must not contain private records.

Outstanding production acceptance: configure and verify the real email provider, production Statamic license, HTTPS/cookies, recovery/mail processes, institutional record policies, backups/restore and deployment. Automated test results are in MODULE_TEST_REPORT.md; registration operations are in REGISTRATION.md.
