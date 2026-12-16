export interface ShowEvent {
  id: string;
  title: string;
  kicker: string;
  description: string;
  starts: string;
  dateLabel: string;
  timeLabel: string;
  doors: string;
  venue: string;
  address: string;
  city: string;
  price: string;
  lineup: Array<string>;
  note: string;
  soldOut: boolean;
  notice?: string;
  // The project the event belongs to, with its name, picture and the colour it is shown in.
  project?: string;
  projectName?: string;
  emblem?: string;
  accent?: string;
}

export const EVENTS: Array<ShowEvent> = [
  {
    id: "miketz-5787",
    title: "ערב שירה לתוך הלילה",
    kicker: "לכל בני הישיבות הקדושים",
    description: "נתאסף כולנו להודות ולהלל להשם על הניסים בימים ההם בזמן הזה.",
    starts: "2026-12-12T20:30:00+02:00",
    dateLabel: "מוצ״ש פרשת מקץ · ב׳ טבת · 12.12",
    timeLabel: "השעה תפורסם בהמשך",
    doors: "",
    venue: "",
    address: "",
    city: "",
    price: "",
    lineup: [],
    note: "פרטים נוספים יבואו בהמשך…",
    soldOut: false,
  },
];

export interface EventRowLike {
  id: string;
  title: string;
  kicker: string | null;
  description: string | null;
  starts: string;
  date_label: string | null;
  time_label: string | null;
  doors: string | null;
  venue: string | null;
  address: string | null;
  city: string | null;
  price: string | null;
  lineup: string | null;
  note: string | null;
  notice?: string | null;
  project?: string;
  projectName?: string;
  emblem?: string;
  accent?: string;
}

export function fromRow(row: EventRowLike): ShowEvent {
  const lineup = (row.lineup ?? "")
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
  return {
    id: row.id,
    title: row.title,
    kicker: row.kicker ?? "",
    description: row.description ?? "",
    starts: row.starts,
    dateLabel: row.date_label ?? "",
    timeLabel: row.time_label ?? "",
    doors: row.doors ?? "",
    venue: row.venue ?? "",
    address: row.address ?? "",
    city: row.city ?? "",
    price: row.price ?? "",
    lineup,
    note: row.note ?? "",
    soldOut: false,
    notice: row.notice ?? "",
    project: row.project ?? "",
    projectName: row.projectName ?? "",
    emblem: row.emblem ?? "",
    accent: row.accent ?? "",
  };
}

export function wazeUrl(address: string): string {
  return `https://waze.com/ul?q=${encodeURIComponent(address)}&navigate=yes`;
}

const DAYS = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"];

const MONTHS = [
  "בינואר",
  "בפברואר",
  "במרץ",
  "באפריל",
  "במאי",
  "ביוני",
  "ביולי",
  "באוגוסט",
  "בספטמבר",
  "באוקטובר",
  "בנובמבר",
  "בדצמבר",
];

export function eventDate(event: ShowEvent): Date {
  return new Date(event.starts);
}

export function formatDay(event: ShowEvent): string {
  if (event.dateLabel.length > 0) {
    return event.dateLabel;
  }
  const d = eventDate(event);
  const day = DAYS[d.getDay()] ?? "";
  const month = MONTHS[d.getMonth()] ?? "";
  return `יום ${day}, ${String(d.getDate())} ${month} ${String(d.getFullYear())}`;
}

export function formatShortDate(event: ShowEvent): string {
  const d = eventDate(event);
  return `${String(d.getDate())}.${String(d.getMonth() + 1)}`;
}

export function formatTime(event: ShowEvent): string {
  // Always Israel time, so the server and every visitor show the same hour.
  return eventDate(event).toLocaleTimeString("en-GB", {
    timeZone: "Asia/Jerusalem",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function upcoming(events: Array<ShowEvent>, now: Date): Array<ShowEvent> {
  const future = events.filter((e) => eventDate(e).getTime() >= now.getTime());
  const ordered: Array<ShowEvent> = [];
  for (const event of future) {
    const at = ordered.findIndex(
      (other) => eventDate(other).getTime() > eventDate(event).getTime(),
    );
    if (at === -1) {
      ordered.push(event);
    } else {
      ordered.splice(at, 0, event);
    }
  }
  return ordered;
}

// Events that already took place, newest first, so the site never looks empty between events.
export function pastEvents(events: Array<ShowEvent>, now: Date): Array<ShowEvent> {
  const ordered: Array<ShowEvent> = [];
  for (const event of events) {
    const time = eventDate(event).getTime();
    if (time >= now.getTime()) {
      continue;
    }
    const at = ordered.findIndex((other) => eventDate(other).getTime() < time);
    if (at === -1) {
      ordered.push(event);
    } else {
      ordered.splice(at, 0, event);
    }
  }
  return ordered;
}

export function timeText(event: ShowEvent): string {
  if (event.timeLabel.length > 0) {
    return event.timeLabel;
  }
  if (event.doors.length > 0) {
    return `פתיחת דלתות ${event.doors} · מתחילים ב־${formatTime(event)}`;
  }
  return `מתחילים ב־${formatTime(event)}`;
}

export function venueText(event: ShowEvent): string {
  return [event.venue, event.address, event.city].filter((part) => part.length > 0).join(", ");
}

// What to search for in a navigation app; empty while no place was published.
export function eventLocation(event: ShowEvent): string {
  const place = event.address.length > 0 ? event.address : event.venue;
  if (place.length === 0) {
    return "";
  }
  return [place, event.city].filter((part) => part.length > 0).join(", ");
}

export function mapsUrl(location: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`;
}
