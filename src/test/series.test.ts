import { describe, expect, it } from "vitest";

import { bumpNumber, bumpTitles, fourWeeksLater } from "@/lib/series";

describe("regular meeting series", () => {
  it("raises the last number by one", () => {
    expect(bumpNumber("מפגש 3")).toBe("מפגש 4");
    expect(bumpNumber("מפגש 9")).toBe("מפגש 10");
    expect(bumpNumber("זיץ 12 של 2027")).toBe("זיץ 12 של 2028");
    expect(bumpNumber("ערב שירה")).toBeNull();
  });

  it("finds the number in the title first, then in the line above it", () => {
    expect(bumpTitles("מפגש 3", "ערב פתיחה")).toStrictEqual({
      title: "מפגש 4",
      kicker: "ערב פתיחה",
    });
    expect(bumpTitles("ערב שירה", "מפגש מספר 7")).toStrictEqual({
      title: "ערב שירה",
      kicker: "מפגש מספר 8",
    });
    expect(bumpTitles("ערב", "שירה")).toStrictEqual({ title: "ערב", kicker: "שירה" });
  });

  it("moves the date four weeks ahead, keeping the hour", () => {
    const from = new Date(2027, 0, 14, 20, 30);
    const next = fourWeeksLater(from);
    expect(next.getFullYear()).toBe(2027);
    expect(next.getMonth()).toBe(1);
    expect(next.getDate()).toBe(11);
    expect(next.getHours()).toBe(20);
    expect(next.getDay()).toBe(from.getDay());
  });
});
