import { describe, expect, it } from "vitest";

import {
  daysInHebrewMonth,
  displayDateLabel,
  gregorianFromHebrew,
  hebrewDateText,
  hebrewLetters,
  hebrewParts,
  isHebrewLeapYear,
  monthsForYear,
  weekdayText,
} from "@/lib/hebrew-date";

describe("hebrew date", () => {
  it("reads the Hebrew date of the launch event", () => {
    const parts = hebrewParts(new Date(2026, 11, 12, 12, 0, 0));

    expect(parts.day).toBe(2);
    expect(parts.month).toBe("טבת");
    expect(parts.year).toBe(5787);
  });

  it("writes day and year in letters the way dates are written", () => {
    expect(hebrewLetters(2)).toBe("ב׳");
    expect(hebrewLetters(15)).toBe("ט״ו");
    expect(hebrewLetters(16)).toBe("ט״ז");
    expect(hebrewLetters(5787)).toBe("תשפ״ז");
  });

  it("turns a Hebrew date back into the civil date it came from", () => {
    const back = gregorianFromHebrew(2, "טבת", 5787);

    expect(back).not.toBeNull();
    expect(back?.getFullYear()).toBe(2026);
    expect(back?.getMonth()).toBe(11);
    expect(back?.getDate()).toBe(12);
  });

  it("round-trips every month of a leap year and a plain year", () => {
    for (const year of [5784, 5787]) {
      for (const month of monthsForYear(year)) {
        const date = gregorianFromHebrew(1, month, year);

        expect(date, `${month} ${String(year)}`).not.toBeNull();
        if (date !== null) {
          const parts = hebrewParts(date);
          expect(parts.month).toBe(month);
          expect(parts.day).toBe(1);
          expect(parts.year).toBe(year);
        }
      }
    }
  });

  it("knows which years carry two Adars", () => {
    expect(isHebrewLeapYear(5784)).toBe(true);
    expect(isHebrewLeapYear(5787)).toBe(true);
    expect(isHebrewLeapYear(5786)).toBe(false);
    expect(monthsForYear(5786)).toContain("אדר");
    expect(monthsForYear(5784)).toContain("אדר ב׳");
  });

  it("gives a month its real length", () => {
    expect(daysInHebrewMonth("ניסן", 5787)).toBe(30);
    expect(daysInHebrewMonth("טבת", 5787)).toBe(29);
  });

  it("names a Saturday night as the Shabbat going out", () => {
    expect(weekdayText(new Date(2026, 11, 12))).toBe("מוצ״ש");
    expect(weekdayText(new Date(2026, 11, 10))).toBe("יום חמישי");
  });

  it("builds the line the site shows", () => {
    expect(hebrewDateText(new Date(2026, 11, 12, 12))).toBe("ב׳ טבת תשפ״ז");
    expect(displayDateLabel(new Date(2026, 11, 12, 20, 30))).toBe("מוצ״ש · ב׳ טבת · 12.12");
  });
});
