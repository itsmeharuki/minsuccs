(() => {
    let installPrompt;
    const refreshInstall = () => document.querySelectorAll('[data-pwa-install]').forEach(button => button.hidden = !installPrompt);
    new MutationObserver(refreshInstall).observe(document.documentElement, {childList: true, subtree: true});
    window.addEventListener('beforeinstallprompt', event => {
        event.preventDefault();
        installPrompt = event;
        document.querySelectorAll('[data-pwa-install]').forEach(button => button.hidden = false);
    });
    window.addEventListener('appinstalled', () => {
        installPrompt = null;
        document.querySelectorAll('[data-pwa-install]').forEach(button => button.hidden = true);
    });
    const worker = window.isSecureContext && 'serviceWorker' in navigator
        ? navigator.serviceWorker.register('/pwa/sw.js', {scope: '/', updateViaCache: 'none'}).catch(() => null)
        : Promise.resolve(null);
    document.addEventListener('click', async event => {
        const button = event.target.closest('[data-pwa-install]');
        if (!button || !installPrompt) return;
        await installPrompt.prompt();
        installPrompt = null;
        document.querySelectorAll('[data-pwa-install]').forEach(item => item.hidden = true);
    });
    async function initialize() {
        const panel = document.querySelector('[data-push-panel]');
        if (!panel) return;
        const enable = panel.querySelector('[data-push-enable]');
        const disable = panel.querySelector('[data-push-disable]');
        const status = panel.querySelector('[data-push-status]');
        if (!enable || !disable) return;
        const supported = window.isSecureContext && 'PushManager' in window && 'Notification' in window;
        if (!supported) {
            status.textContent = 'Push is unavailable in this browser. On iPhone or iPad, add the app to your Home Screen first and open it there.';
            return;
        }
        const registered = await worker;
        if (!registered) { status.textContent = 'Unable to prepare notifications. Reload and try again.'; return; }
        // Subscribe through the active worker; registration alone does not mean activation finished.
        const registration = await navigator.serviceWorker.ready;
        let subscription;
        try { subscription = await registration.pushManager.getSubscription(); }
        catch { status.textContent = 'Unable to read this browser’s notification subscription. Restart the browser and try again.'; return; }
        const brave = !!(navigator.brave && await navigator.brave.isBrave().catch(() => false));
        enable.disabled = !panel.dataset.publicKey || Notification.permission === 'denied';
        disable.disabled = !subscription;
        status.textContent = Notification.permission === 'denied' ? 'Notifications are blocked. Change this site’s notification permission in browser settings to enable them.'
            : subscription ? 'This browser has a subscription. Use Enable to confirm it for this account, or Disable to stop it.'
            : panel.dataset.publicKey ? 'Notifications are off on this browser. You can enable or disable them at any time.' : 'Notifications will be available once the college finishes setup.';
        async function request(method, payload) {
            const response = await fetch('/notifications/subscription', {method, credentials: 'same-origin', headers: {'Content-Type': 'application/json', 'Accept': 'application/json', 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content}, body: JSON.stringify(payload)});
            if (!response.ok) {
                const data = await response.json().catch(() => ({}));
                throw new Error(data.message || 'Unable to save notification preferences. Sign in again and retry.');
            }
        }
        enable.addEventListener('click', async () => {
            enable.disabled = true;
            let created = false;
            let stage = 'permission';
            try {
                const permission = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
                if (permission !== 'granted') throw new Error('Notifications were not enabled. You can change permission in your browser settings.');
                if (!subscription) {
                    stage = 'subscription';
                    const key = panel.dataset.publicKey;
                    const bytes = Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(key.length / 4) * 4, '=')), char => char.charCodeAt(0));
                    subscription = await registration.pushManager.subscribe({userVisibleOnly: true, applicationServerKey: bytes});
                    created = true;
                }
                stage = 'save';
                await request('POST', subscription.toJSON());
                status.textContent = 'Notifications are enabled for this account on this browser.';
                disable.disabled = false;
            } catch (error) {
                if (created && subscription) {
                    try { await subscription.unsubscribe(); } catch { /* Keep the original registration error actionable. */ }
                    subscription = null;
                }
                if (stage === 'subscription' && (error.name === 'AbortError' || /push service/i.test(error.message))) {
                    status.textContent = brave
                        ? 'Brave could not connect to its push service. Open brave://settings/privacy and enable “Use Google services for push messaging”, restart Brave, then click Enable notifications again. If it is already enabled, check whether your VPN or network blocks the push service. No device was registered.'
                        : 'Your browser could not register with its push service. Check the browser’s push-messaging settings and whether your VPN or network blocks the service, then restart the browser and retry. No device was registered.';
                } else if (stage === 'subscription' && error.name === 'NotAllowedError') {
                    status.textContent = 'Your browser blocked push registration. Allow notifications for this site in browser settings, then retry.';
                } else {
                    status.textContent = error.message || 'Unable to enable notifications. Reload and try again.';
                }
            } finally {
                enable.disabled = !panel.dataset.publicKey || Notification.permission === 'denied';
                disable.disabled = !subscription;
            }
        });
        disable.addEventListener('click', async () => {
            disable.disabled = true;
            try {
                if (subscription) {
                    await request('DELETE', {endpoint: subscription.endpoint});
                    await subscription.unsubscribe();
                    subscription = null;
                }
                status.textContent = 'Notifications are disabled on this browser.';
            } catch (error) { status.textContent = error.message; disable.disabled = false; }
        });
    }
    initialize();
    const schedule = document.querySelector('[data-push-schedule]');
    schedule?.form.addEventListener('submit', event => {
        const output = document.querySelector('[data-push-schedule-utc]');
        if (schedule.value) {
            const date = new Date(schedule.value);
            if (Number.isNaN(date.getTime()) || date <= new Date()) { event.preventDefault(); schedule.setCustomValidity('Choose a future date and time.'); schedule.reportValidity(); return; }
            output.value = date.toISOString();
        } else output.value = '';
    });
    schedule?.addEventListener('input', () => schedule.setCustomValidity(''));
})();
