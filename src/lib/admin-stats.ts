const DAY = 24 * 60 * 60 * 1000;
const WEEK = 7 * DAY;

export interface WeekCount {
  // First day of the seven day stretch, as day.month.
  label: string;
  count: number;
}

export interface Dated {
  created_at: string;
}

function shortDate(time: number): string {
  const d = new Date(time);
  return `${String(d.getDate())}.${String(d.getMonth() + 1)}`;
}

function ageOf(row: Dated, now: number): number {
  return now - new Date(row.created_at).getTime();
}

export function countSince(rows: Array<Dated>, days: number, now: number): number {
  return rows.filter((row) => ageOf(row, now) < days * DAY).length;
}

// Seven day stretches ending now, oldest first.
export function weeklyCounts(rows: Array<Dated>, weeks: number, now: number): Array<WeekCount> {
  return Array.from({ length: weeks }, (_, index) => {
    const end = (weeks - 1 - index) * WEEK;
    return {
      label: shortDate(now - end - WEEK + DAY),
      count: rows.filter((row) => {
        const age = Math.max(0, ageOf(row, now));
        return age >= end && age < end + WEEK;
      }).length,
    };
  });
}

// The songs asked for most, counting the same name written with extra spaces once.
export function topSongs(
  bodies: Array<string>,
  limit: number,
): Array<{ song: string; count: number }> {
  const counts = new Map<string, number>();
  for (const body of bodies) {
    const song = body.trim().replaceAll(/\s+/gu, " ");
    if (song.length > 0) {
      counts.set(song, (counts.get(song) ?? 0) + 1);
    }
  }
  const ordered: Array<{ song: string; count: number }> = [];
  for (const [song, count] of counts) {
    const at = ordered.findIndex((other) => other.count < count);
    ordered.splice(at === -1 ? ordered.length : at, 0, { song, count });
  }
  return ordered.slice(0, limit);
}

// Whole calendar days from today until the given moment.
export function daysUntil(starts: string, now: number): number {
  const from = new Date(now);
  const to = new Date(starts);
  from.setHours(0, 0, 0, 0);
  to.setHours(0, 0, 0, 0);
  return Math.round((to.getTime() - from.getTime()) / DAY);
}
