import { describe, expect, it } from "vitest";

import { DEFAULT_PROJECT, parseProject, projectInputSchema, shownProject } from "@/lib/project";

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
