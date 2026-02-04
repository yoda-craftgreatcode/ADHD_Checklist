/**
 * Generate VAPID keys for send-reminders (negrel format).
 * Run: deno run -A scripts/generate-vapid-keys.ts
 *
 * 1. Copy the "VAPID_KEYS_JSON" block to Supabase Edge Function secret VAPID_KEYS_JSON.
 * 2. Copy the "VITE_VAPID_PUBLIC_KEY" value to .env.local as VITE_VAPID_PUBLIC_KEY=...
 */
import * as webpush from "jsr:@negrel/webpush@0.5";

const keyPair = await webpush.generateVapidKeys({ extractable: true });
const exported = await webpush.exportVapidKeys(keyPair);
const publicKeyBase64 = await webpush.exportApplicationServerKey(keyPair);

console.log("\n--- VAPID_KEYS_JSON (Supabase secret) ---\n");
console.log(JSON.stringify(exported, null, 2));

console.log("\n--- VITE_VAPID_PUBLIC_KEY (.env.local) ---\n");
console.log("VITE_VAPID_PUBLIC_KEY=" + publicKeyBase64);
console.log("");
