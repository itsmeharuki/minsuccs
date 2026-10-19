# Security and launch limits

Implemented: session authentication and CSRF; login throttling by account/IP plus endpoint rate limit; active-account checks; exactly admin/student; server role gates; policy/service checks for content writes; validated inputs; escaped plain-text content; no upload endpoint; transactional content/audit saves; owner-scoped released-grade queries; portal no-store/noindex; encrypted Inertia portal history with key clearing on logout; encrypted sessions; password change requires current password and rotates remember token.

Before real use: obtain academic/data handling authority and approved grading/publishing/correction policy; build and review the remaining academic write/import workflow; verify MySQL least privilege, HTTPS, secure/HttpOnly cookies, secret storage, mail/reset delivery, account recovery, retention and incident policy, encrypted backups and tested restore. No compliance or official institutional approval is asserted.

Account provisioning is interactive (`ccs:create-account`); no shared default account or self-registration. Production access must be delivered through the approved channel. Password reset/email verification/recovery and broader session revocation are not implemented in this milestone. Existing sessions remain until expiry; deployments should define revocation requirements.

Do not store grades, identifiers, or private files in editorial content. Uploads/media library are deferred so no unsafe public upload path is exposed. Read visibility is applied in database queries, not frontend controls. Future Statamic CP permissions/account mapping and unpublished asset protection require a separate security review.

