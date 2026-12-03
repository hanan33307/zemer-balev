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

  it("keeps the chosen order and still lists parts that were not saved", () => {
    const design = parseDesign(
      JSON.stringify({
        sections: [
          { id: "faq", hidden: false },
          { id: "gone", hidden: true },
        ],
      }),
    );
    expect(design.sections[0]?.id).toBe("faq");
    expect(design.sections).toHaveLength(SECTIONS.length);
  });

  it("drops links to a part that is switched off", () => {
    const design = parseDesign(JSON.stringify({ sections: [{ id: "videos", hidden: true }] }));
    expect(visibleLinks(design, design.nav).map((link) => link.target)).not.toContain("#videos");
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
