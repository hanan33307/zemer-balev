export interface ShowEvent {
  title: string;
  date: string;
  time: string;
  venue: string;
  address: string;
  price: string;
}

// Sample details until the owner provides the real schedule.
export const EVENTS: Array<ShowEvent> = [
  {
    title: "ערב שירה וזיצים — ניגוני חסידות",
    date: "יום חמישי, 17 בדצמבר 2026",
    time: "20:30",
    venue: "אולם בית הכנסת הגדול",
    address: "רחוב הרב קוק 12, ירושלים",
    price: "₪60",
  },
  {
    title: "זיץ חנוכה — ניגונים ליד הנרות",
    date: "מוצאי שבת, 26 בדצמבר 2026",
    time: "21:00",
    venue: "מרכז קהילתי נווה",
    address: "שדרות הנשיא 5, בני ברק",
    price: "₪50",
  },
  {
    title: "ערב שירה ט״ו בשבט",
    date: "יום שלישי, 2 בפברואר 2027",
    time: "20:00",
    venue: "חצר האומנים",
    address: "רחוב החלוצים 30, צפת",
    price: "₪70",
  },
];

export const INFO_LINE = "03-555-1234";

export function wazeUrl(address: string): string {
  return `https://waze.com/ul?q=${encodeURIComponent(address)}&navigate=yes`;
}
