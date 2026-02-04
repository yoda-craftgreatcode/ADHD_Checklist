/**
 * VAPID public key for Web Push subscription.
 * Set VITE_VAPID_PUBLIC_KEY in .env (from npx web-push generate-vapid-keys).
 */
export function getVapidPublicKey(): string | undefined {
  return import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined;
}
