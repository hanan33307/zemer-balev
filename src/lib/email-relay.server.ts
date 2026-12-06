import { z } from "zod";

import { sameString } from "@/lib/admin.server";
import type { EmailStyle } from "@/lib/design";

const relayResponseSchema = z.object({ ok: z.boolean() });
const quotaResponseSchema = z.object({
  ok: z.boolean(),
  remaining: z.number(),
  rsvp: z.boolean().optional(),
});
const individualResponseSchema = z.object({
  ok: z.boolean(),
  sent: z.array(z.string()),
  remaining: z.number(),
});

const NOT_CONFIGURED =
  "שליחת המייל לא מוגדרת. ב-Lovable: Settings ← Secrets ← להוסיף EMAIL_RELAY_URL ו-EMAIL_RELAY_TOKEN, ואז Publish.";
const FAILED = "השליחה נכשלה. נסו שוב.";

export interface RelayItem {
  email: string;
  unsubscribeUrl: string;
  rsvpUrl: string;
}

export interface IndividualResult {
  ok: boolean;
  sent: Array<string>;
  remaining: number | null;
  error: string;
}

export interface QuotaResult {
  ok: boolean;
  supportsRsvp: boolean;
  remaining: number | null;
  error: string;
}

function relayConfig(): { url: string; token: string } | null {
  const url = process.env["EMAIL_RELAY_URL"]?.trim();
  const token = process.env["EMAIL_RELAY_TOKEN"]?.trim();
  if (url === undefined || token === undefined || url.length === 0 || token.length === 0) {
    return null;
  }
  return { url, token };
}

async function hmacHex(key: string, message: string): Promise<string> {
  const encoder = new TextEncoder();
  const cryptoKey = await globalThis.crypto.subtle.importKey(
    "raw",
    encoder.encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await globalThis.crypto.subtle.sign("HMAC", cryptoKey, encoder.encode(message));
  return [...new Uint8Array(signature)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function unsubscribeSignature(subscriberId: string): Promise<string | null> {
  const config = relayConfig();
  if (config === null) {
    return Promise.resolve(null);
  }
  return hmacHex(config.token, `unsubscribe:${subscriberId}`);
}

export async function unsubscribeSignatureIsValid(
  subscriberId: string,
  signature: string,
): Promise<boolean> {
  const expected = await unsubscribeSignature(subscriberId);
  return expected !== null && sameString(expected, signature);
}

export function rsvpSignature(campaignId: string, subscriberId: string): Promise<string | null> {
  const config = relayConfig();
  if (config === null) {
    return Promise.resolve(null);
  }
  return hmacHex(config.token, `rsvp:${campaignId}:${subscriberId}`);
}

export async function rsvpSignatureIsValid(
  campaignId: string,
  subscriberId: string,
  signature: string,
): Promise<boolean> {
  const expected = await rsvpSignature(campaignId, subscriberId);
  return expected !== null && sameString(expected, signature);
}

type RelayPayload = Readonly<Record<string, string | ReadonlyArray<RelayItem> | EmailStyle>>;

// Posts to the relay and parses the answer with the given schema; null when anything goes wrong.
async function postToRelay<T>(payload: RelayPayload, schema: z.ZodType<T>): Promise<T | null> {
  const config = relayConfig();
  if (config === null) {
    return null;
  }
  try {
    const response = await fetch(config.url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: config.token, ...payload }),
    });
    if (!response.ok) {
      return null;
    }
    const parsed = schema.safeParse(await response.json());
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export async function relayQuota(): Promise<QuotaResult> {
  if (relayConfig() === null) {
    return { ok: false, supportsRsvp: false, remaining: null, error: NOT_CONFIGURED };
  }
  const answer = await postToRelay({ mode: "quota" }, quotaResponseSchema);
  if (answer === null || !answer.ok) {
    return {
      ok: false,
      supportsRsvp: false,
      remaining: null,
      error: "לא הצלחנו לקרוא את מכסת המיילים.",
    };
  }
  return { ok: true, supportsRsvp: answer.rsvp === true, remaining: answer.remaining, error: "" };
}

// One separate email per recipient, each with its own unsubscribe link. The relay stops by itself
// when the daily quota runs out and reports exactly which addresses it did send to.
export async function sendIndividualEmails(
  items: Array<RelayItem>,
  subject: string,
  body: string,
  siteUrl: string,
  style: EmailStyle,
): Promise<IndividualResult> {
  if (relayConfig() === null) {
    return { ok: false, sent: [], remaining: null, error: NOT_CONFIGURED };
  }
  const answer = await postToRelay(
    { mode: "individual", items, subject, body, siteUrl, style },
    individualResponseSchema,
  );
  if (answer === null) {
    return { ok: false, sent: [], remaining: null, error: FAILED };
  }
  return {
    ok: answer.ok,
    sent: answer.sent,
    remaining: answer.remaining,
    error: answer.ok ? "" : FAILED,
  };
}

// Best-effort: a visitor's form submission must succeed even if this fails, so it never throws.
export async function notifyNewMessage(
  subject: string,
  body: string,
  siteUrl: string,
): Promise<void> {
  await postToRelay({ mode: "notify", subject, body, siteUrl }, relayResponseSchema);
}
