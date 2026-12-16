import { describe, expect, it } from "vitest";

import {
  accentVars,
  BLANK_SERIES,
  contrast,
  highestNumber,
  lighter,
  parseEventMeta,
  parseSeriesList,
  seriesInputSchema,
  weeksLater,
} from "@/lib/series";

const INPUT = { ...BLANK_SERIES, name: "זיץ חודשי", id: null, keepEmblem: false, picture: "" };

describe("projects (series of meetings)", () => {
  it("finds the highest meeting number among the titles", () => {
    expect(highestNumber(["מפגש 3", "מפגש 11", "מפגש 7"])).toBe(11);
    expect(highestNumber(["ערב שירה"])).toBe(0);
    expect(highestNumber([])).toBe(0);
  });

  it("moves the date by whole weeks, keeping the hour and the weekday", () => {
    const from = new Date(2027, 0, 14, 20, 30);
    const next = weeksLater(from, 4);
    expect(next.getMonth()).toBe(1);
    expect(next.getDate()).toBe(11);
    expect(next.getHours()).toBe(20);
    expect(next.getDay()).toBe(from.getDay());
  });

  it("needs a name, a valid colour and sensible times", () => {
    expect(seriesInputSchema.safeParse(INPUT).success).toBe(true);
    expect(seriesInputSchema.safeParse({ ...INPUT, name: "" }).success).toBe(false);
    expect(seriesInputSchema.safeParse({ ...INPUT, accent: "red" }).success).toBe(false);
    expect(seriesInputSchema.safeParse({ ...INPUT, time: "25:00" }).success).toBe(false);
    expect(seriesInputSchema.safeParse({ ...INPUT, weeks: 0 }).success).toBe(false);
  });

  it("reads the stored list and drops broken entries", () => {
    const good = { ...BLANK_SERIES, id: "abc123", name: "א", emblem: "" };
    expect(parseSeriesList(JSON.stringify([good, { id: "x" }]))).toStrictEqual([good]);
    expect(parseSeriesList("{")).toStrictEqual([]);
    expect(parseSeriesList(null)).toStrictEqual([]);
  });

  it("reads an event's project and colour, and falls back to none", () => {
    expect(parseEventMeta(JSON.stringify({ project: "abc123", accent: "#f5b301" }))).toStrictEqual({
      project: "abc123",
      accent: "#f5b301",
    });
    expect(parseEventMeta("{")).toStrictEqual({ project: "", accent: "" });
    expect(parseEventMeta(JSON.stringify({ accent: "nope" }))).toStrictEqual({
      project: "",
      accent: "",
    });
  });

  it("recolours the site only for a valid colour", () => {
    expect(accentVars("#22d3ee")?.["--accent-bright"]).toBe("#22d3ee");
    expect(accentVars("#22d3ee")?.["--accent-bright-soft"]).toBe(lighter("#22d3ee"));
    expect(accentVars("#22d3ee")?.["--accent-bright-rgb"]).toBe("34, 211, 238");
    expect(accentVars("")).toBeUndefined();
    expect(accentVars("red")).toBeUndefined();
    expect(accentVars()).toBeUndefined();
    expect(lighter("#000000")).toBe("#595959");
  });

  it("keeps every project colour readable on light and on dark", () => {
    for (const hex of ["#f5b301", "#22d3ee", "#ffff00", "#000000", "#ffffff", "#1e3a8a"]) {
      const vars = accentVars(hex);
      expect(contrast(vars?.["--accent-deep"] ?? "", "#ffffff")).toBeGreaterThanOrEqual(4.5);
      expect(contrast(vars?.["--accent-bright"] ?? "", "#0b1220")).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe("applying a project's details to its meetings", () => {
  it("defaults to leaving existing meetings alone and accepts only known choices", () => {
    const parsed = seriesInputSchema.safeParse(INPUT);
    expect(parsed.success && parsed.data.applyTo).toBe("none");
    expect(seriesInputSchema.safeParse({ ...INPUT, applyTo: "future" }).success).toBe(true);
    expect(seriesInputSchema.safeParse({ ...INPUT, applyTo: "all" }).success).toBe(true);
    expect(seriesInputSchema.safeParse({ ...INPUT, applyTo: "some" }).success).toBe(false);
  });
});
