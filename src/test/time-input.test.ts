import { describe, expect, it } from "vitest";

import { parseTime, shiftHours, shiftQuarters } from "@/lib/time-input";

describe("time input", () => {
  it("reads the ways a time is usually typed", () => {
    expect(["20", "930", "2030", "9:15", "20.45"].map((typed) => parseTime(typed))).toStrictEqual([
      "20:00",
      "09:30",
      "20:30",
      "09:15",
      "20:45",
    ]);
  });

  it("rejects what is not a time", () => {
    expect(["", "25", "20:70", "abc", "2:5"].map((typed) => parseTime(typed))).toStrictEqual([
      null,
      null,
      null,
      null,
      null,
    ]);
  });

  it("steps by hours and quarter hours around midnight", () => {
    expect(shiftHours("23:15", 1)).toBe("00:15");
    expect(shiftQuarters("20:45", 1)).toBe("21:00");
    expect(shiftQuarters("00:00", -1)).toBe("23:45");
    expect(shiftQuarters("20:10", 1)).toBe("20:15");
    expect(shiftQuarters("20:10", -1)).toBe("20:00");
  });
});
