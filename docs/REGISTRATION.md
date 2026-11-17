# Student registration and administrator access

Owner-approved extensions (ADR 016/021/023). Roles are `student`, `admin`, `super_admin`, `fines`. Only the single admin enters Statamic Core; super_admin uses Laravel `/super-admin`, and fines staff use `/fines`. Fines staff cannot approve registrations or read grades.

## Registration workflow

Public student registration accepts only the exact `@minsu.edu.ph` email domain. Addresses are trimmed and lowercased before server validation; other domains and subdomains are rejected before a draft or OTP is created. The registration email field explains this requirement. This does not change existing accounts, staff sign-in or the configured SMTP sender. OTP verification and administrator approval are still required.

While typing a non-school domain after `@`, the email field and its accessible instruction turn red. Sign up stays disabled until a school address is supplied. Backend validation still applies to direct requests. Unverified drafts from before this restriction cannot resend or finish verification with another domain; restart registration with a school email. For production Brevo setup and the PHP 8.4 wrapper, see [Hostinger operations](HOSTINGER_AUTODEPLOY.md#brevo-smtp-and-school-email-registration-2026-11-02).

1. A student opens `/register` and supplies student ID, first/last/optional middle name, email, year, section and a confirmed password. Year choices are First year, Second year, Third year and Fourth year; the server rejects values outside 1–4.
2. The student selects **Sign up**. The OTP form appears only after the registration request succeeds and an email code is sent. The draft is stored encrypted; no user/student is created and nothing appears in the approval queue yet.
3. The student enters the six-digit code at `/register/verify`. Verification creates an email-verified, inactive, pending student. It does not log them in.
4. An active admin opens **CMS → Student records → Student approvals**, or a super admin opens **Laravel → Student approvals**, checks details and approves/rejects. Both use the same locked, audited service. Rejection requires a reason.
5. Approval activates the student account. Pending/rejected students cannot sign in or read student/grade pages. The registration status page can be refreshed from the original browser session.

Review decisions and verified registrations are audited. Reviews lock the account and refuse stale/repeated decisions. Unique email and student ID constraints are rechecked during verification. The registration request cannot set roles, approval status or active flags.

Statamic's separate frontend identity endpoints (`/!/auth/*`) are disabled, including its built-in register/login handlers. They must not bypass the application's OTP and approval checks. Native `/cp` account/password tools remain available under their administrator gates.

## Access levels

| Action | Student | Admin | Super admin |
| --- | --- | --- | --- |
| Own approved student portal/grades | Yes | No impersonation | No impersonation |
| Editorial collections and publication | No | Yes, one CMS account | No CMS access |
| Student directory and verified approvals | No | Yes | Yes |
| Own password settings | Yes | Yes | Yes |
| Laravel staff provisioning | No | No | Yes; only one CMS admin allowed |
| Full audit log | No | No | Yes |

The previous role migration remains historical; it does not give super_admin CMS access after ADR 021. Existing trusted students retain approved status. Public registration always requires OTP plus review. Bootstrap staff using the environment-configured StaffAccountSeeder; trusted CLI provisioning is also supported. Subsequent staff provisioning is in **Laravel → Staff accounts**, with a database-enforced single CMS admin slot. Application roles never derive from CMS groups or stored super flags. See ADMINISTRATION.md.

## Email setup

Native Laragon reads `.env`; Docker reads `.env.docker`. A working SMTP configuration in one does not configure the other. The message "Email verification is not available yet" means the selected mail driver cannot deliver registration email (for example, `MAIL_MAILER=log`). Configure the approved provider's `MAIL_*` settings in the environment used by the running app, keeping credentials private. Preserve the existing application key and database settings. For native Windows startup, restart `npm.cmd run dev:local` after changing mail settings. SMTP connection/authentication and actual inbox delivery must be verified separately; selecting `smtp` alone does not prove delivery.

Configure a real sender in private `.env`. Example for an SMTP provider using port 587:

```dotenv
MAIL_MAILER=smtp
MAIL_SCHEME=smtp
MAIL_HOST=your_smtp_host
MAIL_PORT=587
MAIL_USERNAME=your_sender_account
MAIL_PASSWORD="your_app_password_or_smtp_password"
MAIL_FROM_ADDRESS="your_approved_sender_address"
MAIL_FROM_NAME="MinSU CCS"
```

For implicit TLS on port 465, use `MAIL_SCHEME=smtps`. Follow your provider's sender/account settings. Run `php artisan config:clear` and restart the local server after changes. Sending is synchronous with a 15-second SMTP timeout; no queue worker is needed for OTP delivery.

Normal registration rejects log, array and fallback mail drivers. A delivery failure shows an error and does not create a user or claim verification success. SMTP credentials were not provided during implementation: live inbox/spam-folder delivery remains unverified until the owner configures the provider. Never publish SMTP credentials, OTPs or unverified registration payloads.

## Limits and cleanup

- Codes expire after 10 minutes and allow at most five wrong attempts.
- Resend requires 60 seconds; each recipient can receive at most five verification emails per hour. A resend rotates the code and resets attempts.
- Separate IP limits: five registration starts per 15 minutes, ten verification requests per minute, three resend requests per minute. A hidden honeypot rejects simple form bots.
- Verification challenges are bound to the anonymous browser session. Neither a guessed ID nor a code submitted from another session provides access.
- OTP hashes and encrypted draft details are cleared after verification. Codes are never returned by application HTTP responses.
- Unverified drafts older than 24 hours are prunable. The hourly schedule requires the deployment's normal Laravel scheduler (`php artisan schedule:run` every minute), or run cleanup manually:

```powershell
php artisan model:prune --model=App\Models\StudentRegistration
```

OTP expiry and approved-content visibility work without the scheduler. The scheduler is needed for automatic draft cleanup only. Keep the existing application key: changing it makes encrypted drafts unreadable.

## Verification

Feature tests cover OTP creation, encryption, expiry, resend, quotas, attempt exhaustion, replay, cross-session access, SMTP failure, duplicate student IDs, pending/rejected login blocking, review audit/authorization and admin escalation rejection. Browser tests exercise actual registration, a wrong code then the correct code through a private test mailbox, pending-login rejection, a separate regular-admin session approving the request, and successful student login/profile on desktop and mobile.

The browser mailbox is under ignored `storage/framework/testing` and only the testing environment accepts its log transport. It is not a production delivery mechanism. Academic records and registration approvals remain relational; none are migrated into CMS collections.

## Verification email presentation

Verification emails include MinSU CCS HTML styling and a separate plain-text body. The supplied CCS logo is bundled as `resources/images/ccs-email-logo.png` and embedded directly as an inline CID attachment. PNG and a baked-in white background keep the logo independent of public storage links, remote image downloads and WebP support. Text branding and the selectable six-digit code remain available when a mail app hides images. Some mail clients can still suppress embedded images; inbox rendering must be confirmed in the recipient's own app.

The image optimization script regenerates the email PNG from the unchanged supplied logo. Mailable tests inspect the actual MIME package rather than only a browser screenshot. The layout retains configured OTP expiry and the explicit administrator-approval step; it never places the code in a URL or changes registration authorization.
