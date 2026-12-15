import { z } from "zod";

import { SECTIONS } from "@/lib/design";
import { photoUploadSchema } from "@/lib/gallery";

// One post pinned above everything on the home page. It is a single settings row; its picture
// (if any) is stored like a gallery photo and served from /photo/<id>.
export const PINNED_KEY = "pinned";

const SAFE_TARGET = /^(#|\/(?!\/)|https?:\/\/|mailto:|tel:)/u;

export const pinnedSchema = z.object({
  on: z.boolean(),
  title: z.string().trim().max(100, { message: "הכותרת ארוכה מדי (עד 100 תווים)" }),
  text: z.string().trim().max(600, { message: "הטקסט ארוך מדי (עד 600 תווים)" }),
  buttonLabel: z.string().trim().max(40, { message: "נוסח הכפתור ארוך מדי" }),
  buttonUrl: z
    .string()
    .trim()
    .max(300)
    .refine((value) => value.length === 0 || SAFE_TARGET.test(value), {
      message: "כתובת הכפתור צריכה להתחיל ב-https:// או # או / או tel: או mailto:",
    }),
  // The last day it is shown, as YYYY-MM-DD in Israel; empty means no end date.
  until: z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/u, { message: "תאריך לא תקין" }),
  important: z.boolean(),
  // Where it sits on the home page: the very top, right after the next event, just before one
  // of the sections (named by its id), or at the end.
  place: z
    .string()
    .refine(
      (value) =>
        value === "top" ||
        value === "afterNext" ||
        value === "end" ||
        SECTIONS.some((section) => section.id === value),
    )
    .default("top"),
  image: z.string().regex(/^[a-z0-9]{0,40}$/u),
});

export type Pinned = z.infer<typeof pinnedSchema>;

export const DEFAULT_PINNED: Pinned = {
  on: false,
  title: "",
  text: "",
  buttonLabel: "",
  buttonUrl: "",
  until: "",
  important: false,
  place: "top",
  image: "",
};

// What the admin sends: the picture travels with the save, and the stored one can be kept.
export const pinnedInputSchema = pinnedSchema
  .omit({ image: true })
  .extend({
    keepImage: z.boolean(),
    picture: z.union([z.literal(""), photoUploadSchema.shape.picture]),
  })
  .refine((value) => !value.on || value.title.length > 0 || value.text.length > 0, {
    message: "כדי להציג את ההודעה צריך לכתוב כותרת או טקסט",
  })
  .refine((value) => value.buttonLabel.length === 0 || value.buttonUrl.length > 0, {
    message: "לכפתור צריך גם כתובת",
  });

export function parsePinned(value: string | null): Pinned {
  if (value === null) {
    return DEFAULT_PINNED;
  }
  try {
    const parsed = pinnedSchema.safeParse(JSON.parse(value));
    return parsed.success ? parsed.data : DEFAULT_PINNED;
  } catch {
    return DEFAULT_PINNED;
  }
}

// The spot among the shown sections where the post goes: the number of sections before it.
export function pinnedIndex(place: string, shown: ReadonlyArray<string>): number {
  if (place === "end") {
    return shown.length;
  }
  if (place === "afterNext") {
    return shown.includes("next") ? shown.indexOf("next") + 1 : 0;
  }
  // A section that is switched off leaves the post at the top rather than lost.
  return Math.max(0, shown.indexOf(place));
}

// Today's date in Israel, so a post ends at the end of the day the owner chose.
export function israelDay(now: Date): string {
  return now.toLocaleDateString("en-CA", { timeZone: "Asia/Jerusalem" });
}

// The post for visitors: switched on, has something to say, and not past its last day.
export function shownPinned(post: Pinned, now: Date): Pinned | null {
  const empty = post.title.length === 0 && post.text.length === 0;
  const over = post.until.length > 0 && israelDay(now) > post.until;
  return post.on && !empty && !over ? post : null;
}
