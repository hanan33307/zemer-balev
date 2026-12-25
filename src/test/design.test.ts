import { describe, expect, it } from "vitest";

import {
  changedTexts,
  DEFAULT_DESIGN,
  designSchema,
  parseDesign,
  SECTIONS,
  TEXT_DEFAULTS,
  TEXT_GROUPS,
  visibleLinks,
} from "@/lib/design";
import { fromRow } from "@/lib/events";
import { shareText } from "@/lib/share-image";

describe("editable design", () => {
  it("offers every text for editing exactly once", () => {
    const offered = TEXT_GROUPS.flatMap((group) => group.fields.map((field) => field.key));
    expect(offered).toHaveLength(Object.keys(TEXT_DEFAULTS).length);
    expect(new Set(offered)).toStrictEqual(new Set(Object.keys(TEXT_DEFAULTS)));
  });

  it("is the original site when nothing was saved or what was saved is broken", () => {
    expect(parseDesign(null)).toStrictEqual(DEFAULT_DESIGN);
    expect(parseDesign("{oops")).toStrictEqual(DEFAULT_DESIGN);
    expect(changedTexts(DEFAULT_DESIGN.texts)).toStrictEqual({});
  });

  it("lets optional texts be emptied but keeps required ones", () => {
    const design = parseDesign(JSON.stringify({ texts: { "hero.onAir": "", "contact.send": "" } }));
    expect(design.texts["hero.onAir"]).toBe("");
    expect(design.texts["contact.send"]).toBe(TEXT_DEFAULTS["contact.send"]);
  });

  it("keeps the chosen order and puts parts that were not saved in their usual place", () => {
    // An order saved before the photos and the archive existed.
    const saved = [
      "faq",
      "next",
      "events",
      "about",
      "videos",
      "testimonials",
      "requests",
      "contact",
      "subscribe",
      "gone",
    ].map((id) => ({ id, hidden: false }));
    const ids = parseDesign(JSON.stringify({ sections: saved })).sections.map((item) => item.id);
    // The project explanation is new and goes first; the saved order follows it.
    expect(ids.slice(0, 2)).toStrictEqual(["project", "faq"]);
    expect(ids).toHaveLength(SECTIONS.length);
    expect(ids.indexOf("gallery")).toBe(ids.indexOf("videos") + 1);
    expect(ids.indexOf("past")).toBe(ids.indexOf("gallery") + 1);
    // The joining meter came later and follows the sign-up box.
    expect(ids.slice(-2)).toStrictEqual(["subscribe", "meter"]);
  });

  it("puts signing up right after the event when no order was saved", () => {
    expect(DEFAULT_DESIGN.sections.slice(0, 3).map((item) => item.id)).toStrictEqual([
      "project",
      "next",
      "subscribe",
    ]);
  });

  it("drops links to a part that is switched off", () => {
    const design = parseDesign(JSON.stringify({ sections: [{ id: "videos", hidden: true }] }));
    expect(visibleLinks(design, design.nav).map((link) => link.target)).not.toContain("#videos");
  });

  it("sends the events link to the event at the top when no further events are listed", () => {
    const targets = visibleLinks(DEFAULT_DESIGN, DEFAULT_DESIGN.nav, ["events"]).map(
      (link) => link.target,
    );
    expect(targets).toContain("#top");
    expect(targets).not.toContain("#events");
    const gallery = { id: "g", label: "תמונות", target: "#gallery", hidden: false };
    expect(visibleLinks(DEFAULT_DESIGN, [gallery], ["gallery"])).toStrictEqual([]);
  });

  it("refuses addresses that could run code", () => {
    const bad = { id: "x", label: "לחצו", target: "javascript:alert(1)", hidden: false };
    expect(designSchema.safeParse({ nav: [bad] }).success).toBe(false);
    expect(designSchema.safeParse({ logo: "https://example.com/a.png" }).success).toBe(false);
  });

  it("puts the subtitle above the title and the description below, when shared", () => {
    const event = fromRow({
      id: "1",
      title: "כותרת ראשית",
      kicker: "תת כותרת",
      description: "תיאור הערב",
      starts: "2026-12-12T18:00:00.000Z",
      date_label: "",
      time_label: "",
      doors: "",
      venue: "",
      address: "",
      city: "",
      price: "",
      lineup: "",
      note: "",
    });
    const shared = shareText(event, "https://example.com");
    expect(shared.indexOf("תת כותרת")).toBeLessThan(shared.indexOf("כותרת ראשית"));
    expect(shared.indexOf("כותרת ראשית")).toBeLessThan(shared.indexOf("תיאור הערב"));
  });
});

describe("meetings layout", () => {
  it("puts the project first, hides concerts-style parts and keeps every section once", async () => {
    const { forMeetings } = await import("@/lib/design");
    const design = forMeetings(DEFAULT_DESIGN);
    const ids = design.sections.map((item) => item.id);
    expect(ids.slice(0, 4)).toStrictEqual(["project", "next", "events", "subscribe"]);
    expect(new Set(ids).size).toBe(SECTIONS.length);
    expect(ids).toHaveLength(SECTIONS.length);
    expect(design.sections.find((item) => item.id === "requests")?.hidden).toBe(true);
    expect(design.sections.find((item) => item.id === "about")?.hidden).toBe(false);
    expect(design.texts["event.share"]).toBe("הביאו חבר");
    expect(design.nav.map((link) => link.target)).toContain("#project");
  });
});
