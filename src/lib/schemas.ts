import { z } from "zod";

const phoneRule = z
  .string()
  .trim()
  .regex(/^[0-9+\- ]{9,15}$/u, { message: "נא למלא מספר טלפון תקין" });

export const messageSchema = z.object({
  name: z.string().trim().min(1, { message: "נא למלא שם" }).max(100, { message: "השם ארוך מדי" }),
  phone: phoneRule,
  email: z
    .string()
    .trim()
    .min(1, { message: "נא למלא כתובת מייל" })
    .max(150, { message: "המייל ארוך מדי" })
    .regex(/^[^@\s]+@[^@\s]+\.[^@\s]+$/u, { message: "נא למלא כתובת מייל תקינה" }),
  kind: z.string().trim().max(60),
  body: z
    .string()
    .trim()
    .min(2, { message: "נא לכתוב הודעה" })
    .max(2000, { message: "ההודעה ארוכה מדי" }),
});

export type MessageInput = z.infer<typeof messageSchema>;

export const eventSchema = z.object({
  id: z.uuid().nullable(),
  title: z.string().trim().min(1, { message: "נא למלא כותרת" }).max(160),
  kicker: z.string().trim().max(80),
  description: z.string().trim().max(600),
  starts: z.string().min(1, { message: "נא למלא תאריך ושעה" }),
  dateLabel: z.string().trim().max(120),
  timeLabel: z.string().trim().max(80),
  doors: z.string().trim().max(10),
  venue: z.string().trim().max(120),
  address: z.string().trim().max(200),
  city: z.string().trim().max(80),
  price: z.string().trim().max(40),
  lineup: z.string().trim().max(300),
  note: z.string().trim().max(300),
  published: z.boolean(),
  notice: z.string().trim().max(200, { message: "הודעת העדכון ארוכה מדי" }).default(""),
  // The project it belongs to (empty for a regular event) and a colour of its own.
  project: z.string().max(40).default(""),
  accent: z.union([z.literal(""), z.string().regex(/^#[0-9a-fA-F]{6}$/u)]).default(""),
});

export type EventInput = z.infer<typeof eventSchema>;

export const videoSchema = z.object({
  id: z.uuid().nullable(),
  title: z.string().trim().min(1, { message: "נא למלא כותרת" }).max(160),
  youtubeId: z
    .string()
    .trim()
    .regex(/^[\w-]{11}$/u, { message: "מזהה יוטיוב לא תקין" }),
  sortOrder: z.number().int().min(0).max(999),
  published: z.boolean(),
});

export type VideoInput = z.infer<typeof videoSchema>;

export const videoShortSchema = z.object({
  youtubeId: videoSchema.shape.youtubeId,
  short: z.boolean(),
});

export const songRequestSchema = z.object({
  name: z.string().trim().max(60, { message: "השם ארוך מדי" }),
  song: z
    .string()
    .trim()
    .min(2, { message: "נא לכתוב שם של שיר" })
    .max(120, { message: "השם ארוך מדי" }),
});

export type SongRequestInput = z.infer<typeof songRequestSchema>;

export const testimonialSchema = z.object({
  name: z.string().trim().min(2, { message: "נא למלא שם" }).max(80, { message: "השם ארוך מדי" }),
  role: z.string().trim().max(80, { message: "התיאור ארוך מדי" }),
  quote: z
    .string()
    .trim()
    .min(10, { message: "נא לכתוב קצת יותר" })
    .max(600, { message: "ההמלצה ארוכה מדי" }),
});

export type TestimonialInput = z.infer<typeof testimonialSchema>;

// What the owner writes or corrects in the admin area; the id is empty for a new one.
export const adminPraiseSchema = testimonialSchema.extend({
  id: z.uuid().nullable(),
  approved: z.boolean(),
});

export const approvalSchema = z.object({ id: z.uuid(), approved: z.boolean() });

export const adminCodeSchema = z.object({
  code: z.string().min(1, { message: "נא להקליד קוד" }).max(200),
});

export const idSchema = z.object({ id: z.uuid() });

export const unsubscribeSchema = z.object({
  id: z.uuid(),
  sig: z.string().regex(/^[0-9a-f]{64}$/u),
});

export const rsvpSchema = z.object({
  campaign: z.uuid(),
  id: z.uuid(),
  sig: z.string().regex(/^[0-9a-f]{64}$/u),
  answer: z.enum(["yes", "no"]),
});

export const bulkEmailSchema = z.object({
  withRsvp: z.boolean(),
  ids: z.array(z.uuid()).min(1, { message: "נא לבחור לפחות נרשם אחד" }).max(2000),
  subject: z
    .string()
    .trim()
    .min(1, { message: "נא למלא נושא" })
    .max(150, { message: "הנושא ארוך מדי" }),
  body: z
    .string()
    .trim()
    .min(1, { message: "נא לכתוב תוכן" })
    .max(5000, { message: "ההודעה ארוכה מדי" }),
});

export type BulkEmailInput = z.infer<typeof bulkEmailSchema>;

export const handledSchema = z.object({ id: z.uuid(), handled: z.boolean() });
