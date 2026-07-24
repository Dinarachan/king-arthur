// Service Worker — уведомление об окончании таймера отдыха
const NOTIF_TAG = 'rest-timer';
let notifTimeout = null;

self.addEventListener('message', event => {
  const data = event.data;
  if (!data) return;

  if (data.type === 'SCHEDULE_NOTIFICATION') {
    if (notifTimeout) clearTimeout(notifTimeout);
    const delay = Math.max(0, data.endTime - Date.now());
    notifTimeout = setTimeout(() => {
      self.registration.showNotification('💪 KING ARTHUR — Король зала!', {
        body: 'Отдых окончен — следующий подход!',
        vibrate: [200, 100, 200],
        tag: NOTIF_TAG,
        renotify: true,
        silent: false
      });
      notifTimeout = null;
    }, delay);
  }

  if (data.type === 'CANCEL_NOTIFICATION') {
    if (notifTimeout) { clearTimeout(notifTimeout); notifTimeout = null; }
    self.registration.getNotifications({ tag: NOTIF_TAG })
      .then(ns => ns.forEach(n => n.close()));
  }
});

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

// Нажатие на уведомление — открыть приложение
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
      for (const c of cs) { if ('focus' in c) return c.focus(); }
      if (clients.openWindow) return clients.openWindow('./');
    })
  );
});
