import { getVapidPublicKey } from "./push-config";
import { supabase } from "./supabase";

/** Decode base64url VAPID public key to Uint8Array for pushManager.subscribe(). */
function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = atob(base64);
  const output = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    output[i] = rawData.charCodeAt(i);
  }
  return output;
}

export type PushSubscribeResult =
  | { ok: true; subscription: PushSubscription }
  | {
      ok: false;
      reason: "unsupported" | "permission_denied" | "no_vapid" | "error";
      message?: string;
    };

/**
 * Request notification permission and subscribe to push with VAPID.
 * Returns subscription JSON for saving to backend.
 */
export async function requestPermissionAndSubscribe(): Promise<PushSubscribeResult> {
  if (!("Notification" in window) || !("PushManager" in window)) {
    return { ok: false, reason: "unsupported" };
  }

  const vapidPublicKey = getVapidPublicKey()?.trim();
  if (!vapidPublicKey) {
    return { ok: false, reason: "no_vapid" };
  }

  let keyBytes: Uint8Array;
  try {
    keyBytes = urlBase64ToUint8Array(vapidPublicKey);
  } catch {
    return { ok: false, reason: "error", message: "VAPID key is not valid base64" };
  }
  // VAPID public key must be 65 bytes (uncompressed P-256 point)
  if (keyBytes.length !== 65) {
    return {
      ok: false,
      reason: "error",
      message: `VAPID key must be 65 bytes (got ${keyBytes.length}). Check .env.local.`,
    };
  }

  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    return { ok: false, reason: "permission_denied" };
  }

  try {
    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: keyBytes as BufferSource,
    });
    return { ok: true, subscription };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { ok: false, reason: "error", message };
  }
}

/**
 * Save push subscription to Supabase (user_push_subscriptions).
 * Call after requestPermissionAndSubscribe() when ok and user is logged in.
 */
export async function saveSubscriptionToSupabase(
  subscription: PushSubscription,
): Promise<void> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.user?.id) throw new Error("No session");

  const json = subscription.toJSON();
  const endpoint = json.endpoint;
  const p256dh = json.keys?.p256dh;
  const auth = json.keys?.auth;
  if (!endpoint || !p256dh || !auth) throw new Error("Invalid subscription");

  const { error } = await supabase.from("user_push_subscriptions").upsert(
    {
      user_id: session.user.id,
      endpoint,
      p256dh,
      auth,
    },
    { onConflict: "user_id,endpoint" },
  );
  if (error) throw error;
}
