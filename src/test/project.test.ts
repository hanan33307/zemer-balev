import { describe, expect, it } from "vitest";

import {
  DEFAULT_PROJECT,
  parseProject,
  popupVersion,
  projectInputSchema,
  shownProject,
} from "@/lib/project";

const INPUT = { ...DEFAULT_PROJECT, keepImage: false, picture: "" };

describe("project explanation", () => {
  it("is shown only when switched on and not empty, without blank steps", () => {
    expect(shownProject(DEFAULT_PROJECT)).toBeNull();
    expect(shownProject({ ...DEFAULT_PROJECT, title: "כותרת" })).toBeNull();
    const shown = shownProject({ ...DEFAULT_PROJECT, on: true, title: "כותרת", steps: ["א", ""] });
    expect(shown?.steps).toStrictEqual(["א"]);
  });

  it("needs a title or text to be switched on, and a link for the button", () => {
    expect(projectInputSchema.safeParse({ ...INPUT, on: true }).success).toBe(false);
    expect(projectInputSchema.safeParse({ ...INPUT, on: true, text: "טקסט" }).success).toBe(true);
    expect(projectInputSchema.safeParse({ ...INPUT, buttonLabel: "לחצו" }).success).toBe(false);
  });

  it("allows at most five steps and safe links only", () => {
    const steps = ["1", "2", "3", "4", "5", "6"];
    expect(projectInputSchema.safeParse({ ...INPUT, steps }).success).toBe(false);
    expect(
      projectInputSchema.safeParse({ ...INPUT, buttonLabel: "x", buttonUrl: "javascript:alert(1)" })
        .success,
    ).toBe(false);
  });

  it("falls back to the empty one when the stored value is broken", () => {
    expect(parseProject("{")).toStrictEqual(DEFAULT_PROJECT);
    expect(parseProject(null)).toStrictEqual(DEFAULT_PROJECT);
  });
});

describe("project window", () => {
  it("is off by default, and old saved values still read with its defaults", () => {
    expect(DEFAULT_PROJECT.popup).toBe(false);
    const old = parseProject(
      JSON.stringify({ ...DEFAULT_PROJECT, on: true, title: "א", popup: undefined }),
    );
    expect(old.popup).toBe(false);
    expect(old.popupDelay).toBe(5);
    expect(old.popupRepeat).toBe("once");
  });

  it("limits the delay and the repeat choice", () => {
    expect(projectInputSchema.safeParse({ ...INPUT, popupDelay: 121 }).success).toBe(false);
    expect(projectInputSchema.safeParse({ ...INPUT, popupDelay: 0 }).success).toBe(true);
    expect(projectInputSchema.safeParse({ ...INPUT, popupRepeat: "daily" }).success).toBe(false);
  });

  it("gives a new version when the text changes", () => {
    const base = { ...DEFAULT_PROJECT, title: "כותרת", text: "טקסט" };
    expect(popupVersion(base)).toBe(popupVersion({ ...base }));
    expect(popupVersion(base)).not.toBe(popupVersion({ ...base, text: "טקסט אחר" }));
  });
});

describe("project look and places", () => {
  it("defaults to the plain card, in the page, without a floating button", () => {
    const old = parseProject(
      JSON.stringify({ ...DEFAULT_PROJECT, on: true, title: "א", look: undefined }),
    );
    expect(old.look).toBe("plain");
    expect(old.inPage).toBe(true);
    expect(old.floatButton).toBe(false);
  });

  it("accepts only known looks and valid colours", () => {
    expect(
      projectInputSchema.safeParse({ ...INPUT, look: "color", color: "#f5b301" }).success,
    ).toBe(true);
    expect(projectInputSchema.safeParse({ ...INPUT, look: "neon" }).success).toBe(false);
    expect(projectInputSchema.safeParse({ ...INPUT, color: "gold" }).success).toBe(false);
    expect(projectInputSchema.safeParse({ ...INPUT, floatLabel: "א".repeat(31) }).success).toBe(
      false,
    );
  });
});
