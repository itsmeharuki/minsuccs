/* Only the generic offline screen and supplied icons are stored offline.
 * Never cache portal HTML, Inertia responses, CMS, APIs or student records. */
const CACHE = 'ccs-offline-v1';
const FILES = ['/assets/pwa/offline.html', '/assets/pwa/icon-192.png', '/assets/pwa/icon-512.png'];
self.addEventListener('install', event => {
    event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)));
});
self.addEventListener('activate', event => {
    event.waitUntil(Promise.all([
        caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('ccs-offline-') && key !== CACHE).map(key => caches.delete(key)))),
        self.clients.claim(),
    ]));
});
self.addEventListener('fetch', event => {
    if (event.request.method !== 'GET' || event.request.mode !== 'navigate') return;
    event.respondWith(fetch(event.request).catch(async () => {
        const fallback = await caches.match('/assets/pwa/offline.html');
        return fallback || new Response('You are offline. Reconnect to use MinSU CCS.', {status: 503, headers: {'Content-Type': 'text/plain'}});
    }));
});
self.addEventListener('push', event => {
    let data = {};
    try { data = event.data?.json() || {}; } catch { /* Show a generic alert. */ }
    const allowed = ['/student/announcements', '/student/events', '/student/dashboard'];
    const url = allowed.includes(data.url) ? data.url : '/student/dashboard';
    event.waitUntil(self.registration.showNotification(data.title === 'MinSU CCS reminder' ? data.title : 'Important MinSU CCS update', {
        body: 'Sign in to your portal to view college information.',
        icon: '/assets/pwa/icon-192.png',
        tag: typeof data.tag === 'string' ? data.tag.slice(0, 80) : 'ccs-update',
        data: {url},
    }));
});
self.addEventListener('notificationclick', event => {
    event.notification.close();
    const allowed = ['/student/announcements', '/student/events', '/student/dashboard'];
    const path = allowed.includes(event.notification.data?.url) ? event.notification.data.url : '/student/dashboard';
    event.waitUntil(self.clients.openWindow(new URL(path, self.location.origin).href));
});
