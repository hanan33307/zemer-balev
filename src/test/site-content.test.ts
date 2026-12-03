import { describe, expect, it } from "vitest";

import { DEFAULT_ABOUT } from "@/lib/about";
import { aboutLibrarySchema, activeContent, libraryFor, singleVersion } from "@/lib/about-versions";
import { DEFAULT_FAQ, faqSchema, shownQuestions } from "@/lib/faq";

describe("about wordings", () => {
  it("starts with what the site shows now", () => {
    expect(activeContent(libraryFor(null, DEFAULT_ABOUT))).toStrictEqual(DEFAULT_ABOUT);
  });

  it("keeps the other wordings and follows the live one", () => {
    const stored = singleVersion(DEFAULT_ABOUT);
    stored.versions.push({ id: "b", name: "נוסח 2", content: { ...DEFAULT_ABOUT, title: "אחר" } });
    const live = { ...DEFAULT_ABOUT, title: "חי" };
    const library = libraryFor(JSON.stringify(stored), live);
    expect(library.versions.map((v) => v.content.title)).toStrictEqual(["חי", "אחר"]);
  });

  it("refuses a choice that points at nothing", () => {
    const broken = { ...singleVersion(DEFAULT_ABOUT), activeId: "gone" };
    expect(aboutLibrarySchema.safeParse(broken).success).toBe(false);
  });
});

describe("questions", () => {
  it("treats questions saved before hiding existed as shown", () => {
    const parsed = faqSchema.parse({ items: [{ id: "1", q: "שאלה", a: "תשובה" }] });
    expect(shownQuestions(parsed.items)).toHaveLength(1);
  });

  it("leaves hidden questions off the site", () => {
    const items = DEFAULT_FAQ.map((item, index) => ({
      id: item.id,
      q: item.q,
      a: item.a,
      hidden: index > 0,
    }));
    expect(shownQuestions(items).map((item) => item.id)).toStrictEqual(["faq-1"]);
  });
});
