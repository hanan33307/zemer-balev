const DAY_MINUTES = 24 * 60;

function format(total: number): string {
  const wrapped = ((total % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES;
  const hours = String(Math.floor(wrapped / 60)).padStart(2, "0");
  return `${hours}:${String(wrapped % 60).padStart(2, "0")}`;
}

function minutesOf(time: string): number {
  return Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
}

// What the owner may type: "20", "930", "2030", "9:15", "20.30". Null when it is not a time.
export function parseTime(typed: string): string | null {
  const match = /^(\d{1,2})(?:[:.]?(\d{2}))?$/u.exec(typed.trim());
  if (match === null) {
    return null;
  }
  const hours = Number(match[1]);
  const minutes = Number(match[2] ?? "0");
  return hours < 24 && minutes < 60 ? format(hours * 60 + minutes) : null;
}

export function shiftHours(time: string, steps: number): string {
  return format(minutesOf(time) + steps * 60);
}

// Moves to the neighbouring quarter hour, carrying into the hour like a clock.
export function shiftQuarters(time: string, steps: number): string {
  const quarters = minutesOf(time) / 15;
  const from = steps > 0 ? Math.floor(quarters) : Math.ceil(quarters);
  return format((from + steps) * 15);
}
