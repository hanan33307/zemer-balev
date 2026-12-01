export interface HebrewParts {
  day: number;
  month: string;
  year: number;
}

const PLAIN_MONTHS = [
  "תשרי",
  "חשוון",
  "כסלו",
  "טבת",
  "שבט",
  "אדר",
  "ניסן",
  "אייר",
  "סיוון",
  "תמוז",
  "אב",
  "אלול",
];

const LEAP_MONTHS = [
  "תשרי",
  "חשוון",
  "כסלו",
  "טבת",
  "שבט",
  "אדר א׳",
  "אדר ב׳",
  "ניסן",
  "אייר",
  "סיוון",
  "תמוז",
  "אב",
  "אלול",
];

const WEEKDAYS = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"];

export function isHebrewLeapYear(year: number): boolean {
  return (7 * year + 1) % 19 < 7;
}

export function monthsForYear(year: number): Array<string> {
  return isHebrewLeapYear(year) ? LEAP_MONTHS : PLAIN_MONTHS;
}

const formatter = new Intl.DateTimeFormat("he-IL-u-ca-hebrew", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export function hebrewParts(date: Date): HebrewParts {
  const parts = formatter.formatToParts(date);
  const read = (type: string): string => parts.find((p) => p.type === type)?.value ?? "";
  return {
    day: Math.trunc(Number(read("day"))),
    month: read("month"),
    year: Math.trunc(Number(read("year"))),
  };
}

const LETTER_TABLE: Array<[number, string]> = [
  [400, "ת"],
  [300, "ש"],
  [200, "ר"],
  [100, "ק"],
  [90, "צ"],
  [80, "פ"],
  [70, "ע"],
  [60, "ס"],
  [50, "נ"],
  [40, "מ"],
  [30, "ל"],
  [20, "כ"],
  [10, "י"],
  [9, "ט"],
  [8, "ח"],
  [7, "ז"],
  [6, "ו"],
  [5, "ה"],
  [4, "ד"],
  [3, "ג"],
  [2, "ב"],
  [1, "א"],
];

/* Gematria for a day or a year, with the thousands dropped as dates are written. */
export function hebrewLetters(num: number): string {
  if (num <= 0) {
    return "";
  }
  let left = num % 1000;
  let letters = "";
  for (const [value, char] of LETTER_TABLE) {
    while (left >= value) {
      letters += char;
      left -= value;
    }
  }
  letters = letters.replace("יה", "טו").replace("יו", "טז");
  if (letters.length === 0) {
    return "";
  }
  if (letters.length === 1) {
    return `${letters}׳`;
  }
  return `${letters.slice(0, -1)}״${letters.slice(-1)}`;
}

export function startOfDay(date: Date): Date {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

/*
 * Hebrew to civil date. There is no reverse Intl call, so this walks days out from an
 * estimate: a Hebrew year begins in the civil year 3761 years earlier, in autumn.
 */
export function gregorianFromHebrew(day: number, month: string, year: number): Date | null {
  const estimate = new Date(year - 3761, 8, 1);
  estimate.setHours(12, 0, 0, 0);
  for (let i = -60; i < 420; i += 1) {
    const candidate = new Date(estimate);
    candidate.setDate(candidate.getDate() + i);
    const parts = hebrewParts(candidate);
    if (parts.day === day && parts.month === month && parts.year === year) {
      return startOfDay(candidate);
    }
  }
  return null;
}

export function daysInHebrewMonth(month: string, year: number): number {
  for (let day = 30; day >= 29; day -= 1) {
    if (gregorianFromHebrew(day, month, year) !== null) {
      return day;
    }
  }
  return 29;
}

/* "ב׳ טבת תשפ״ז" */
export function hebrewDateText(date: Date): string {
  const parts = hebrewParts(date);
  return `${hebrewLetters(parts.day)} ${parts.month} ${hebrewLetters(parts.year)}`;
}

/* Saturday evenings are named for the Shabbat going out, which is how events are announced. */
export function weekdayText(date: Date): string {
  if (date.getDay() === 6) {
    return "מוצ״ש";
  }
  return `יום ${WEEKDAYS[date.getDay()] ?? ""}`;
}

/* The line the site shows: "מוצ״ש · ב׳ טבת · 12.12" */
export function displayDateLabel(date: Date): string {
  const parts = hebrewParts(date);
  const civil = `${String(date.getDate())}.${String(date.getMonth() + 1)}`;
  return `${weekdayText(date)} · ${hebrewLetters(parts.day)} ${parts.month} · ${civil}`;
}
