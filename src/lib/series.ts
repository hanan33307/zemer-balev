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

// A lighter shade of the colour, for the soft highlights next to it.
export function lighter(hex: string): string {
  const parts = [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16));
  return `#${parts
    .map((part) =>
      Math.round(part + (255 - part) * 0.35)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

// Inline style that recolours everything inside that uses the site's highlight colour.
export function accentVars(accent?: string): Record<string, string> | undefined {
  return accent === undefined || !HEX.test(accent)
    ? undefined
    : { "--neon": accent, "--neon-soft": lighter(accent) };
}
