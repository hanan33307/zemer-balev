import { z } from "zod";

const relayResponseSchema = z.object({ ok: z.boolean() });

const NOT_CONFIGURED =
  "שליחת המייל לא מוגדרת. ב-Lovable: Settings ← Secrets ← להוסיף EMAIL_RELAY_URL ו-EMAIL_RELAY_TOKEN, ואז Publish.";
const FAILED = "השליחה נכשלה. נסו שוב.";

function relayConfig(): { url: string; token: string } | null {
  const url = process.env["EMAIL_RELAY_URL"]?.trim();
  const token = process.env["EMAIL_RELAY_TOKEN"]?.trim();
  if (url === undefined || token === undefined || url.length === 0 || token.length === 0) {
    return null;
  }
  return { url, token };
}

export async function sendBulkEmail(
  recipients: Array<string>,
  subject: string,
  body: string,
  siteUrl: string,
): Promise<{ ok: boolean; error: string }> {
  const config = relayConfig();
  if (config === null) {
    return { ok: false, error: NOT_CONFIGURED };
  }
  try {
    const response = await fetch(config.url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: config.token, recipients, subject, body, siteUrl }),
    });
    const parsed = relayResponseSchema.safeParse(await response.json());
    if (!response.ok || !parsed.success || !parsed.data.ok) {
      return { ok: false, error: FAILED };
    }
    return { ok: true, error: "" };
  } catch {
    return { ok: false, error: FAILED };
  }
}

// Best-effort: a visitor's form submission must succeed even if this fails, so it never throws.
export async function notifyNewMessage(
  subject: string,
  body: string,
  siteUrl: string,
): Promise<void> {
  const config = relayConfig();
  if (config === null) {
    return;
  }
  try {
    await fetch(config.url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: config.token, mode: "notify", subject, body, siteUrl }),
    });
  } catch {
    // Swallowed — see doc comment above.
  }
}
