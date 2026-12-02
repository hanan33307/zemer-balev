import { HebrewCalendar, flags } from "@hebcal/core";

export type JewishEventKind = "parsha" | "roshChodesh" | "fast" | "yomTov" | "holiday";

export interface JewishEvent {
  kind: JewishEventKind;
  label: string;
}

export function dayKey(date: Date): string {
  return `${String(date.getFullYear())}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function kindOf(mask: number): JewishEventKind {
  if ((mask & flags.PARSHA_HASHAVUA) !== 0) {
    return "parsha";
  }
  if ((mask & flags.ROSH_CHODESH) !== 0) {
    return "roshChodesh";
  }
  if ((mask & (flags.MAJOR_FAST | flags.MINOR_FAST)) !== 0) {
    return "fast";
  }
  if ((mask & flags.CHAG) !== 0) {
    return "yomTov";
  }
  return "holiday";
}

// Israel luach (single day of yom tov), Hebrew names without nikud. Modern/secular days and
// learning schedules are left out: the owner wants the traditional calendar only.
export function jewishEventsBetween(start: Date, end: Date): Map<string, Array<JewishEvent>> {
  const found = HebrewCalendar.calendar({
    start,
    end,
    il: true,
    sedrot: true,
    noModern: true,
    noMinorFast: false,
    noRoshChodesh: false,
    noSpecialShabbat: false,
  });
  const byDay = new Map<string, Array<JewishEvent>>();
  for (const event of found) {
    const mask = event.mask;
    if ((mask & (flags.MODERN_HOLIDAY | flags.USER_EVENT)) !== 0) {
      continue;
    }
    const key = dayKey(event.getDate().greg());
    const list = byDay.get(key) ?? [];
    list.push({ kind: kindOf(mask), label: event.render("he-x-NoNikud") });
    byDay.set(key, list);
  }
  return byDay;
}
