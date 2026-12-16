// A regular meeting repeats: the next one is the last one with the number one higher and the date
// four weeks later (the same weekday and hour). Only what changed is left for the owner to set.

// Raises the last number in the text by one; null when the text has no number.
export function bumpNumber(text: string): string | null {
  const found = [...text.matchAll(/\d+/gu)].at(-1);
  if (found === undefined) {
    return null;
  }
  const start = found.index;
  const next = String(Number(found[0]) + 1);
  return `${text.slice(0, start)}${next}${text.slice(start + found[0].length)}`;
}

// The meeting number can sit in the title ("מפגש 3") or in the line above it ("מפגש מספר 3").
export interface Titles {
  title: string;
  kicker: string;
}

export function bumpTitles(title: string, kicker: string): Titles {
  const inTitle = bumpNumber(title);
  if (inTitle !== null) {
    return { title: inTitle, kicker };
  }
  const inKicker = bumpNumber(kicker);
  return { title, kicker: inKicker ?? kicker };
}

const WEEK_DAYS = 7;
const WEEKS = 4;

// Four weeks after the given moment, at the same local hour.
export function fourWeeksLater(from: Date): Date {
  const next = new Date(from.getTime());
  next.setDate(next.getDate() + WEEKS * WEEK_DAYS);
  return next;
}
