/**
 * Service Worker for PWA (install, offline) and Web Push.
 * Push handler is a stub: shows notification with payload title/body.
 */
const CACHE_NAME = "adhd-tracker-v1";

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  let title = "Reminder";
  let body = "";
  if (event.data) {
    try {
      const data = event.data.json();
      title = data.title ?? title;
      body = data.body ?? body;
    } catch {
      try {
        body = event.data.text();
      } catch {
        // ignore
      }
    }
  }
  const options = {
    body,
    icon: "/vite.svg",
    badge: "/vite.svg",
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      if (clientList.length > 0 && clientList[0].focus) {
        return clientList[0].focus();
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow("/");
      }
    }),
  );
});
