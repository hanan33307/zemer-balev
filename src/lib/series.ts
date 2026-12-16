import { z } from "zod";

import { photoUploadSchema } from "@/lib/gallery";

// The moment that many weeks after the given one, at the same local hour and on the same weekday.
export function weeksLater(from: Date, weeks: number): Date {
  const next = new Date(from.getTime());
  next.setDate(next.getDate() + weeks * 7);
  return next;
}

// ---- Projects: a named series of meetings that share their details and their look ----

export const SERIES_KEY = "series";
// Per event: which project it belongs to and its own colour, as one small JSON value.
export const EVENT_META_PREFIX = "eventmeta:";

export const HEX = /^#[0-9a-fA-F]{6}$/u;

// Colours that read well on the dark invitation and on the site.
export const ACCENTS: ReadonlyArray<{ name: string; hex: string }> = [
  { name: "תכלת", hex: "#22d3ee" },
  { name: "זהב", hex: "#f5b301" },
  { name: "ירוק", hex: "#34d399" },
  { name: "כתום", hex: "#fb923c" },
  { name: "ורוד", hex: "#f472b6" },
  { name: "סגול", hex: "#a78bfa" },
  { name: "אדום", hex: "#f87171" },
  { name: "כחול", hex: "#60a5fa" },
];

const accentField = z.union([z.literal(""), z.string().regex(HEX, { message: "צבע לא תקין" })]);

const SERIES_ID = z.string().regex(/^[a-z0-9]{6,40}$/u);

export const seriesIdSchema = z.object({ id: SERIES_ID });

export const seriesSchema = z.object({
  id: SERIES_ID,
  name: z.string().trim().min(1, { message: "נא למלא שם לפרויקט" }).max(60),
  accent: accentField,
  // A picture that stands for the project, kept like a gallery photo.
  emblem: z.string().regex(/^[a-z0-9]{0,40}$/u),
  // What every new meeting starts from. "{מספר}" in the title becomes the meeting number.
  title: z.string().trim().max(160),
  kicker: z.string().trim().max(80),
  description: z.string().trim().max(600),
  // The usual start time, as HH:MM, and how many weeks pass between meetings.
  time: z.union([z.literal(""), z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/u)]),
  weeks: z.number().int().min(1).max(12),
  timeLabel: z.string().trim().max(80),
  doors: z.string().trim().max(10),
  venue: z.string().trim().max(120),
  address: z.string().trim().max(200),
  city: z.string().trim().max(80),
  price: z.string().trim().max(40),
  lineup: z.string().trim().max(300),
  note: z.string().trim().max(300),
});

export type Series = z.infer<typeof seriesSchema>;

export const seriesInputSchema = seriesSchema.omit({ id: true, emblem: true }).extend({
  id: SERIES_ID.nullable(),
  keepEmblem: z.boolean(),
  // Also copy the general details to the project's existing meetings: none, only those still
  // ahead, or all of them. The title and the date of a meeting are never touched.
  applyTo: z.enum(["none", "future", "all"]).default("none"),
  picture: z.union([z.literal(""), photoUploadSchema.shape.picture]),
});

export const NUMBER_MARK = "{מספר}";

export const BLANK_SERIES: Omit<Series, "id" | "emblem"> = {
  name: "",
  accent: "#22d3ee",
  title: `מפגש ${NUMBER_MARK}`,
  kicker: "",
  description: "",
  time: "20:30",
  weeks: 4,
  timeLabel: "",
  doors: "",
  venue: "",
  address: "",
  city: "",
  price: "",
  lineup: "",
  note: "",
};

export function parseSeriesList(value: string | null): Array<Series> {
  if (value === null) {
    return [];
  }
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) {
      return [];
    }
    const list: Array<Series> = [];
    for (const item of parsed) {
      const one = seriesSchema.safeParse(item);
      if (one.success) {
        list.push(one.data);
      }
    }
    return list;
  } catch {
    return [];
  }
}

export interface EventMeta {
  project: string;
  accent: string;
}

export function parseEventMeta(value: string | null): EventMeta {
  const none: EventMeta = { project: "", accent: "" };
  if (value === null) {
    return none;
  }
  try {
    const parsed = z
      .object({ project: z.string().max(40).default(""), accent: accentField.default("") })
      .safeParse(JSON.parse(value));
    return parsed.success ? parsed.data : none;
  } catch {
    return none;
  }
}

// The highest meeting number among the project's titles; 0 when none has a number.
export function highestNumber(titles: ReadonlyArray<string>): number {
  let best = 0;
  for (const title of titles) {
    const found = [...title.matchAll(/\d+/gu)].at(-1);
    if (found !== undefined) {
      best = Math.max(best, Number(found[0]));
    }
  }
  return best;
}

function channels(hex: string): Array<number> {
  return [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16));
}

// The colour moved a part of the way (0 to 1) towards black (0) or white (255).
function mixed(hex: string, towards: 0 | 255, share: number): string {
  return `#${channels(hex)
    .map((part) =>
      Math.round(part + (towards - part) * share)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

function luminance(hex: string): number {
  const [red = 0, green = 0, blue = 0] = channels(hex).map((part) => {
    const value = part / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

// The WCAG contrast between two colours, from 1 (the same) to 21 (black on white).
export function contrast(one: string, other: string): number {
  const a = luminance(one);
  const b = luminance(other);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

// The same colour, moved only as far as needed to be readable on the given background.
function readable(hex: string, background: string, towards: 0 | 255): string {
  for (let share = 0; share < 1; share += 0.05) {
    const shade = mixed(hex, towards, share);
    if (contrast(shade, background) >= 5) {
      return shade;
    }
  }
  return towards === 0 ? "#000000" : "#ffffff";
}

// A lighter shade of the colour, for the soft highlights next to it.
export function lighter(hex: string): string {
  return mixed(hex, 255, 0.35);
}

// Inline style that recolours everything inside that uses the site's highlight colour. It
// carries a shade for dark surfaces and one for light ones; styles.css picks between them.
export function accentVars(accent?: string): Record<string, string> | undefined {
  if (accent === undefined || !HEX.test(accent)) {
    return undefined;
  }
  const bright = readable(accent, "#0b1220", 255);
  const soft = lighter(bright);
  const deep = readable(accent, "#ffffff", 0);
  // The stylesheet for old phones fades colours with rgba(), so it needs the plain numbers too.
  return {
    "--accent-bright": bright,
    "--accent-bright-rgb": channels(bright).join(", "),
    "--accent-bright-soft": soft,
    "--accent-bright-soft-rgb": channels(soft).join(", "),
    "--accent-deep": deep,
    "--accent-deep-rgb": channels(deep).join(", "),
  };
}
