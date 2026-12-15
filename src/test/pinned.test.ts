import { describe, expect, it } from "vitest";

import {
  DEFAULT_PINNED,
  parsePinned,
  pinnedIndex,
  pinnedInputSchema,
  shownPinned,
} from "@/lib/pinned";

const POST = { ...DEFAULT_PINNED, on: true, title: "הרשמה נפתחה" };

describe("pinned post", () => {
  it("is shown only when switched on and with something to say", () => {
    const now = new Date("2026-12-15T10:00:00.000Z");
    expect(shownPinned(POST, now)).toStrictEqual(POST);
    expect(shownPinned({ ...POST, on: false }, now)).toBeNull();
    expect(shownPinned({ ...POST, title: "" }, now)).toBeNull();
  });

  it("ends at the end of the chosen day in Israel", () => {
    const post = { ...POST, until: "2026-12-15" };
    // 21:30 UTC is 23:30 in Israel that day; 22:30 UTC is already the next day.
    expect(shownPinned(post, new Date("2026-12-15T21:30:00.000Z"))).not.toBeNull();
    expect(shownPinned(post, new Date("2026-12-15T22:30:00.000Z"))).toBeNull();
  });

  it("checks what the admin sends", () => {
    const { image: _image, ...rest } = POST;
    const fields = { ...rest, keepImage: false, picture: "" };
    expect(pinnedInputSchema.safeParse(fields).success).toBe(true);
    expect(pinnedInputSchema.safeParse({ ...fields, title: "", text: "" }).success).toBe(false);
    expect(pinnedInputSchema.safeParse({ ...fields, buttonLabel: "לחצו" }).success).toBe(false);
    expect(
      pinnedInputSchema.safeParse({ ...fields, buttonLabel: "לחצו", buttonUrl: "javascript:1" })
        .success,
    ).toBe(false);
  });

  it("falls back to nothing when what was saved is broken", () => {
    expect(parsePinned("{oops")).toStrictEqual(DEFAULT_PINNED);
    expect(parsePinned(null)).toStrictEqual(DEFAULT_PINNED);
  });

  it("finds its place among the sections that are shown", () => {
    const shown = ["next", "subscribe", "events", "faq"];
    expect(pinnedIndex("top", shown)).toBe(0);
    expect(pinnedIndex("afterNext", shown)).toBe(1);
    expect(pinnedIndex("events", shown)).toBe(2);
    expect(pinnedIndex("end", shown)).toBe(4);
    // A part that is switched off, or no longer exists, leaves it at the top.
    expect(pinnedIndex("about", shown)).toBe(0);
    expect(pinnedIndex("afterNext", ["events"])).toBe(0);
  });

  it("refuses a place that does not exist", () => {
    const { image: _image, ...rest } = POST;
    const fields = { ...rest, keepImage: false, picture: "" };
    expect(pinnedInputSchema.safeParse({ ...fields, place: "faq" }).success).toBe(true);
    expect(pinnedInputSchema.safeParse({ ...fields, place: "nowhere" }).success).toBe(false);
  });
});
