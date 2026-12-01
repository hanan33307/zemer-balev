export interface ShowEvent {
  id: string;
  title: string;
  kicker: string;
  starts: string;
  doors: string;
  venue: string;
  address: string;
  city: string;
  price: string;
  lineup: Array<string>;
  note: string;
  soldOut: boolean;
}

export const EVENTS: Array<ShowEvent> = [
  {
    id: "kislev-niggunim",
    title: "ערב שירה וזיצים — ניגוני חסידות",
    kicker: "ערב פתיחה",
    starts: "2026-12-17T20:30:00+02:00",
    doors: "20:00",
    venue: "אולם בית הכנסת הגדול",
    address: "רחוב הרב קוק 12, ירושלים",
    city: "ירושלים",
    price: "₪60",
    lineup: ["תזמורת הבית", "מקהלת הנערים"],
    note: "ישיבה בהפרדה · חניה בחצר",
    soldOut: false,
  },
  {
    id: "chanuka-zitz",
    title: "זיץ חנוכה — ניגונים ליד הנרות",
    kicker: "מוצאי שבת חנוכה",
    starts: "2026-12-26T21:00:00+02:00",
    doors: "20:30",
    venue: "מרכז קהילתי נווה",
    address: "שדרות הנשיא 5, בני ברק",
    city: "בני ברק",
    price: "₪50",
    lineup: ["כליזמרים"],
    note: "הדלקת נרות ציבורית בפתיחה",
    soldOut: false,
  },
  {
    id: "tu-bishvat",
    title: "ערב שירה ט״ו בשבט",
    kicker: "בחצר האומנים",
    starts: "2027-02-02T20:00:00+02:00",
    doors: "19:30",
    venue: "חצר האומנים",
    address: "רחוב החלוצים 30, צפת",
    city: "צפת",
    price: "₪70",
    lineup: ["אורח מיוחד"],
    note: "מספר מקומות מוגבל",
    soldOut: false,
  },
];

export interface EventRowLike {
  id: string;
  title: string;
  kicker: string | null;
  starts: string;
  doors: string | null;
  venue: string | null;
  address: string | null;
  city: string | null;
  price: string | null;
  lineup: string | null;
  note: string | null;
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
    starts: row.starts,
    doors: row.doors ?? "",
    venue: row.venue ?? "",
    address: row.address ?? "",
    city: row.city ?? "",
    price: row.price ?? "",
    lineup,
    note: row.note ?? "",
    soldOut: false,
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
  const d = eventDate(event);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export function upcoming(events: Array<ShowEvent>, now: Date): Array<ShowEvent> {
  const future = events.filter((e) => eventDate(e).getTime() >= now.getTime());
  const ordered: Array<ShowEvent> = [];
  for (const event of future) {
    const at = ordered.findIndex((other) => eventDate(other).getTime() > eventDate(event).getTime());
    if (at === -1) {
      ordered.push(event);
    } else {
      ordered.splice(at, 0, event);
    }
  }
  return ordered;
}

function icsStamp(date: Date): string {
  return `${date.toISOString().replaceAll(/[-:]/gu, "").slice(0, 15)}Z`;
}

export function googleCalendarUrl(event: ShowEvent): string {
  const start = eventDate(event);
  const end = new Date(start.getTime() + 3 * 60 * 60 * 1000);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: `${icsStamp(start)}/${icsStamp(end)}`,
    details: `${event.note} · כניסה ${event.price}`,
    location: `${event.venue}, ${event.address}`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
