import { describe, expect, it } from "vitest";

import { EVENTS, formatTime } from "@/lib/events";

describe("formatTime", () => {
  it("shows Israel time whatever zone the code runs in", () => {
    const [sample] = EVENTS;
    expect(sample).toBeDefined();
    if (sample !== undefined) {
      expect(formatTime({ ...sample, starts: "2026-12-12T18:30:00.000Z" })).toBe("20:30");
      expect(formatTime({ ...sample, starts: "2026-07-12T17:30:00.000Z" })).toBe("20:30");
    }
  });
});
