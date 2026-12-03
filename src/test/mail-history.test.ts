import { describe, expect, it } from "vitest";

import { archiveEntry, newestFirst, parseCampaign } from "@/lib/mail-history";
import type { MailCampaign } from "@/lib/mail-history";

const NOW = "2026-12-03T10:00:00.000Z";

function campaign(id: string, sentAt: string, sent: Array<string>): MailCampaign {
  return { id, rsvp: true, subject: id, body: "שלום", sent, sentAt };
}

describe("sent message history", () => {
  it("reads a message that was stored before dates were recorded", () => {
    const old = parseCampaign('{"id":"a","subject":"s","body":"b","sent":["1"]}');
    expect(old?.sentAt).toBe("");
  });

  it("puts away a message that reached someone, and dates it", () => {
    expect(archiveEntry(campaign("a", "", ["1"]), NOW)?.sentAt).toBe(NOW);
    expect(archiveEntry(campaign("a", "2026-11-01", ["1"]), NOW)?.sentAt).toBe("2026-11-01");
  });

  it("keeps nothing for a message nobody received", () => {
    expect(archiveEntry(campaign("a", "", []), NOW)).toBeNull();
  });

  it("lists the latest message first", () => {
    const list = newestFirst([
      campaign("old", "2026-01-01", ["1"]),
      campaign("new", "2026-12-01", ["1"]),
      campaign("middle", "2026-06-01", ["1"]),
    ]);
    expect(list.map((item) => item.id)).toStrictEqual(["new", "middle", "old"]);
  });
});
