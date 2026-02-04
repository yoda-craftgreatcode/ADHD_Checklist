/**
 * Registers the Service Worker for PWA and Web Push.
 * Call once after app load (e.g. from main.tsx).
 */
export function registerServiceWorker(): void {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return;
  }
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      .then((registration) => {
        console.debug("[SW] registered", registration.scope);
      })
      .catch((err) => {
        console.warn("[SW] registration failed", err);
      });
  });
}
