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

describe("email preview with a custom look", () => {
  it("matches the Google script when the look is changed", () => {
    const style = {
      tagline: "שרים ביחד",
      footer: "החתימה שלנו",
      button: "לכל הפרטים",
      rsvpYes: "מגיע",
      rsvpNo: "לא מגיע",
      unsubscribe: "להפסיק?",
      unsubscribeLink: "להסרה",
      accent: "#ff8800",
      background: "#112233",
    };
    const script = readFileSync("scripts/email-relay/email-relay.gs", "utf8");
    const call = `emailHtml(subject, body, site, style.button, "/", site + "/unsubscribe?preview=1", site + "/rsvp?preview=1", style)`;
    const fromGoogle = z
      .string()
      .parse(
        runInNewContext(`${script}\n${call}`, { subject: SUBJECT, body: BODY, site: SITE, style }),
      );
    expect(emailPreviewHtml(SUBJECT, BODY, SITE, true, style)).toBe(fromGoogle);
  });
});
