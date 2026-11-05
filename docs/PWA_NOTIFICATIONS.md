# Installable app and browser push

Install through your browser's Install action or the Install MinSU CCS button in the public or portal footer when an install prompt is available. On iPhone/iPad use Share → Add to Home Screen, then open that installed app to enable push (iOS/iPadOS 16.4+). HTTPS is required outside localhost/127.0.0.1. Availability varies by browser and OS.

The root-scoped worker stores only the generic offline screen and supplied-logo icons. Navigations use the network with an offline fallback. No authenticated HTML, CMS pages, Inertia responses, APIs, grades or account records are stored offline. No offline writes are supported.

## Student controls

Use **App & notifications** in the student workspace. Permission is requested only after clicking **Enable notifications**. Each device opts in independently. Disable removes the account's server subscription and browser subscription. Change blocked permissions in browser settings. On shared devices, disable before switching accounts; subscriptions cannot be silently reassigned. Generic alerts may continue after signing out, but opening portal information requires authentication. No personal or academic information appears in the notification.

### Browser registration troubleshooting

“Registration failed - push service error” occurs while the browser is obtaining its provider subscription, before the app can save a device. Site notification permission alone does not prove that the browser's push provider is available. In Brave, check `brave://settings/privacy` → **Use Google services for push messaging**; enable it if desired, restart Brave and retry. If already enabled, check VPN/firewall/network access to the browser's push provider. The website cannot change this browser-wide preference. See [Brave's tracking issue](https://github.com/brave/brave-browser/issues/2362).

The client distinguishes provider subscription failure from permission denial and server-save errors. Brave detection supplies specific recovery instructions; other browsers receive general provider/network guidance. It uses the active service worker, skips a redundant permission prompt when already granted and keeps Retry/Disable controls consistent after a failure. No success is reported and no server subscription is created when the provider rejects registration. Error-path regression tests simulate rejection and do not establish real push delivery.

## Administrator controls

The native CMS admin follows **Account → App & notifications**; super admins use the link in their Laravel workspace. Both can queue important updates or reminders to opted-in, active, approved students. Fines staff and students cannot send, cancel or inspect dispatch history. Eligibility is rechecked before delivery. Destinations are limited to student announcements, events or overview pages, where existing publication/privacy rules apply. Publish actual information in the CMS first. Dispatch metadata does not duplicate editorial or academic content.

Schedule a future device-local date/time (converted to UTC), or leave empty for the next scheduler run. Confirmation is required; actions are audited and rate-limited. Cancellation prevents remaining deliveries but cannot recall delivered or in-flight alerts. “Processed” means recipients were prepared, not proof of device display.

## Server setup

1. Install locked Composer dependencies and run `php artisan migrate --force` against the intended environment.
2. Run `php artisan ccs:push-keys` once. It writes `storage/app/private/webpush.env` with restrictive permissions without printing secrets; existing files are never replaced. Preserve both the application key and VAPID pair across releases. Alternatively set private `VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY` environment variables.
3. Set `VAPID_SUBJECT=mailto:your-real-contact@example.edu`. Production requires this explicit contact. Local development defaults to its configured mail sender. Back up the private key file with persistent storage; never commit it.
4. Clear/rebuild configuration and route caches after deployment. `/pwa/sw.js` must return JavaScript and `Service-Worker-Allowed: /`; the manifest/icons under `/assets/pwa/` must be served.
5. Configure one cron job per minute, for example `* * * * * cd /path/to/current && /opt/alt/php84/usr/bin/php artisan schedule:run >> /path/to/private/scheduler.log 2>&1`. Do not run two schedulers for one database. Use `php artisan schedule:list` to inspect; `php artisan ccs:push-dispatch` runs delivery manually.
6. Verify receipt using a consenting test device before relying on alerts. Do not send tests to a live student audience without coordinating the notice.

Docker bootstrap generates missing private keys in its existing storage volume and applies additive migrations. Rebuild once with `docker compose --env-file .env.docker up -d --build` after this dependency/entrypoint change. Apache starts `schedule:work` automatically and logs to `storage/logs/scheduler.log`. Existing accounts, CMS content and database volumes are preserved. Native development can run `php artisan schedule:work` in another terminal.

Delivery uses encrypted Web Push/VAPID through Minishlink WebPush, bounded request timeouts, no redirects and known browser push provider hosts. Subscriptions are encrypted, uniquely hashed and limited to ten per account. Expired endpoints are deleted. Due notices snapshot eligible subscriptions once; new subscribers do not receive old alerts. Each run handles up to 100 deliveries. Temporary failures retry after five minutes, up to three attempts. A ten-minute claim prevents concurrent sends of one row. Recovery after interruption is at-least-once; stable notification tags reduce visible duplicates. Browser permissions, OS settings, network and provider behavior affect receipt.

Tests cover roles, ownership, encryption, endpoint restrictions, cancellation, schedules, eligible recipients, retries, expired endpoints, manifest/worker behavior and browser layouts. Mocked transport checks do not prove real device receipt.

References: [MDN installability](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable), [WebKit iOS/iPadOS push](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/), [Minishlink WebPush](https://github.com/web-push-libs/web-push-php).
