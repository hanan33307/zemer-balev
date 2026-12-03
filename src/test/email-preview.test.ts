import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { z } from "zod";

import { emailPreviewHtml } from "@/lib/email-preview";

const SITE = "https://example.test";
const SUBJECT = 'ערב שירה <"מיוחד">';
const BODY = "שלום & ברכה,\nשורה שניה\n\n\nפסקה נוספת";

// Runs the real Google script and asks it for the same email.
function fromScript(withRsvp: boolean): string {
  const script = readFileSync("scripts/email-relay/email-relay.gs", "utf8");
  const call = `emailHtml(subject, body, site, "לאתר", "/", site + "/unsubscribe?preview=1", rsvp)`;
  return z.string().parse(
    runInNewContext(`${script}\n${call}`, {
      subject: SUBJECT,
      body: BODY,
      site: SITE,
      rsvp: withRsvp ? `${SITE}/rsvp?preview=1` : "",
    }),
  );
}

describe("email preview", () => {
  it("matches what the Google script sends, with the answer buttons", () => {
    expect(emailPreviewHtml(SUBJECT, BODY, SITE, true)).toBe(fromScript(true));
  });

  it("matches without the answer buttons", () => {
    expect(emailPreviewHtml(SUBJECT, BODY, SITE, false)).toBe(fromScript(false));
  });
});
