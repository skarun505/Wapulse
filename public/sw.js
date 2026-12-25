self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  const data = event.data ? event.data.json() : {};
  const title = data.title || 'WaPulse';
  const options = {
    body: data.body || 'New WhatsApp message received.',
    icon: '/brand/logo-mark.svg',
    badge: '/brand/logo-mark.svg',
    data: { url: data.url || '/inbox' },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || '/inbox';
  event.waitUntil(self.clients.openWindow(target));
});
