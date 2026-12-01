export interface Service {
  id: string;
  title: string;
  text: string;
  icon: "chuppah" | "prayer" | "singing";
}

export const SERVICES: Array<Service> = [
  {
    id: "singing",
    title: "ערבי שירה וניגונים",
    text: "ערבי שירה סוחפים שמחברים את הקהל דרך ניגונים מוכרים ומנגינות חדשות.",
    icon: "singing",
  },
  {
    id: "chuppah",
    title: "ליווי חופות מרגשות",
    text: "מוזיקה חיה שמלווה את החופה ברגישות, בעוצמה הנכונה ובבחירת שירים מותאמת לזוג ולמשפחה.",
    icon: "chuppah",
  },
  {
    id: "prayer",
    title: "תפילות חג מוזיקאליות",
    text: "הפקה מוזיקלית לתפילות ולהתכנסויות חג — ניגונים, שירה וחיבור קהילתי, ברוח מרוממת ומכובדת.",
    icon: "prayer",
  },
];

export interface Testimonial {
  id: string;
  quote: string;
  name: string;
  role: string;
}

export const TESTIMONIALS: Array<Testimonial> = [
  {
    id: "israel-dubi",
    quote:
      "הליווי בחופה היה מדויק ומרגש. הרגשנו שמבינים את האווירה ויודעים לבנות רגעים שמרימים את כולם בלי להשתלט על הטקס.",
    name: "ישראל ודובי",
    role: "חברים של החתן",
  },
  {
    id: "buzaglo",
    quote: "הזיץ שהיה אצלי במתחם פשוט המיס אותי.",
    name: "בוזגלו",
    role: "אחראי מתחם זיו אור",
  },
  {
    id: "roli-yaffe",
    quote: "תפילת החג הזאת היתה התפילה הכי טובה שלי בחיים.",
    name: "רולי יפה",
    role: "בחור מישיבת בין הזמנים",
  },
];

export interface VideoClip {
  id: string;
  youtubeId: string;
  title: string;
}

export const VIDEOS: Array<VideoClip> = [
  { id: "v1", youtubeId: "nkXxWGo0YyQ", title: "תיעוד מאירוע" },
  { id: "v2", youtubeId: "WmI5XVbQhsc", title: "תיעוד מאירוע" },
  { id: "v3", youtubeId: "DGvkjhf-pdk", title: "תיעוד מאירוע" },
  { id: "v4", youtubeId: "XprZh0GvuD4", title: "תיעוד מאירוע" },
  { id: "v5", youtubeId: "4LkgBkOJK9g", title: "תיעוד מאירוע" },
  { id: "v6", youtubeId: "8FVvxoeiegg", title: "תיעוד מאירוע" },
  { id: "v7", youtubeId: "D5XcTPLi5Hk", title: "תיעוד מאירוע" },
  { id: "v8", youtubeId: "c3dWTMEy8vo", title: "תיעוד מאירוע" },
  { id: "v9", youtubeId: "5yoCaAFbcaw", title: "תיעוד מאירוע" },
  { id: "v10", youtubeId: "w3_hOTcWHJg", title: "תיעוד מאירוע" },
  { id: "v11", youtubeId: "jsaJeHrCvIs", title: "תיעוד מאירוע" },
  { id: "v12", youtubeId: "AQyL9M5XpJs", title: "תיעוד מאירוע" },
];

export function youtubeWatchUrl(youtubeId: string): string {
  return `https://www.youtube.com/watch?v=${youtubeId}`;
}

export function youtubeEmbedUrl(youtubeId: string): string {
  return `https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0`;
}

export function youtubeThumbUrl(youtubeId: string): string {
  return `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`;
}

export function youtubeIdFromUrl(value: string): string | null {
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return null;
  }
  if (/^[\w-]{11}$/u.test(trimmed)) {
    return trimmed;
  }
  const patterns = [
    /youtube\.com\/watch\?[^#]*\bv=([\w-]{11})/u,
    /youtu\.be\/([\w-]{11})/u,
    /youtube\.com\/embed\/([\w-]{11})/u,
    /youtube\.com\/shorts\/([\w-]{11})/u,
    /youtube\.com\/live\/([\w-]{11})/u,
  ];
  for (const pattern of patterns) {
    const found = pattern.exec(trimmed);
    if (found !== null) {
      return found[1] ?? null;
    }
  }
  return null;
}
