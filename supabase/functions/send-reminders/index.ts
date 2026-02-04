// Send reminder push notifications: for current HH:mm in app timezone, find users
// who should be reminded and send Web Push to their subscriptions.
// Invoke via cron every minute (e.g. Supabase pg_cron or external).

import * as webpush from "jsr:@negrel/webpush@0.5";
import { createClient } from "npm:@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const VAPID_KEYS_JSON = Deno.env.get("VAPID_KEYS_JSON");
// Optional: when set, require X-Cron-Secret header to match (use when JWT verification is OFF).
const CRON_SECRET = Deno.env.get("CRON_SECRET");

// App timezone: reminder times in Settings are interpreted in this zone.
const APP_TIMEZONE = "Europe/Bucharest";

// Fixed titles/bodies (could later be i18n or per-user).
const MORNING_TITLE = "Morning check-in";
const MORNING_BODY = "Time to take your medication and do your morning check-in.";
const EVENING_TITLE = "Evening check-in";
const EVENING_BODY = "Time for your evening check-in.";

/** Current time HH:mm in app timezone (e.g. Europe/Bucharest). */
function nowHHmmInAppTz(): string {
  return new Date().toLocaleTimeString("en-GB", {
    timeZone: APP_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders() });
  }

  // When CRON_SECRET is set, require X-Cron-Secret header (for use with JWT verification OFF).
  if (CRON_SECRET && req.headers.get("X-Cron-Secret") !== CRON_SECRET) {
    return jsonResponse({ error: "Unauthorized" }, { status: 401 });
  }

  if (!VAPID_KEYS_JSON) {
    return jsonResponse(
      { error: "VAPID_KEYS_JSON secret not set" },
      { status: 500 },
    );
  }

  let vapidKeys: webpush.ExportedVapidKeys;
  try {
    vapidKeys = JSON.parse(VAPID_KEYS_JSON) as webpush.ExportedVapidKeys;
  } catch {
    return jsonResponse(
      { error: "Invalid VAPID_KEYS_JSON" },
      { status: 500 },
    );
  }

  webpush.importVapidKeys(vapidKeys);
  const appServer = await webpush.ApplicationServer.new({
    contactInformation: "mailto:support@example.com",
    vapidKeys,
  });

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
  const currentHHmm = nowHHmmInAppTz();

  const { data: reminders, error: remindersError } = await supabase
    .from("user_reminders")
    .select("user_id, morning_enabled, morning_time, evening_enabled, evening_time");

  if (remindersError) {
    return jsonResponse(
      { error: "Failed to fetch reminders", detail: remindersError.message },
      { status: 500 },
    );
  }

  // user_id -> "morning" | "evening" (prefer morning if both match)
  const userToType = new Map<string, "morning" | "evening">();
  for (const r of reminders ?? []) {
    if (r.morning_enabled && r.morning_time === currentHHmm) {
      userToType.set(r.user_id, "morning");
    }
    if (r.evening_enabled && r.evening_time === currentHHmm) {
      if (!userToType.has(r.user_id)) userToType.set(r.user_id, "evening");
    }
  }

  const userIdsToRemind = [...userToType.keys()];
  if (userIdsToRemind.length === 0) {
    return jsonResponse({ ok: true, sent: 0, now: currentHHmm, timezone: APP_TIMEZONE });
  }

  const { data: subscriptions, error: subError } = await supabase
    .from("user_push_subscriptions")
    .select("id, user_id, endpoint, p256dh, auth")
    .in("user_id", userIdsToRemind);

  if (subError) {
    return jsonResponse(
      { error: "Failed to fetch subscriptions", detail: subError.message },
      { status: 500 },
    );
  }

  let sent = 0;
  const goneIds: string[] = [];

  for (const sub of subscriptions ?? []) {
    const type = userToType.get(sub.user_id);
    if (!type) continue;

    const title = type === "morning" ? MORNING_TITLE : EVENING_TITLE;
    const body = type === "morning" ? MORNING_BODY : EVENING_BODY;
    const payload = JSON.stringify({ title, body });

    const subscriptionObj: webpush.PushSubscription = {
      endpoint: sub.endpoint,
      keys: { p256dh: sub.p256dh, auth: sub.auth },
    };

    try {
      const subscriber = appServer.subscribe(subscriptionObj);
      await subscriber.pushTextMessage(payload, {});
      sent++;
    } catch (e) {
      if (e instanceof webpush.PushMessageError && e.isGone()) {
        goneIds.push(sub.id);
      }
      console.error("Push failed", sub.id, e);
    }
  }

  if (goneIds.length > 0) {
    await supabase.from("user_push_subscriptions").delete().in("id", goneIds);
  }

  return jsonResponse({
    ok: true,
    sent,
    now: currentHHmm,
    timezone: APP_TIMEZONE,
    removed: goneIds.length,
  });
});

function jsonResponse(body: unknown, init?: ResponseInit): Response {
  return new Response(JSON.stringify(body), {
    ...init,
    headers: { "Content-Type": "application/json", ...corsHeaders(), ...init?.headers },
  });
}

function corsHeaders(): Record<string, string> {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  };
}
