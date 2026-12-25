import { z } from "zod";

import { israelDay } from "@/lib/pinned";

// "Friend brings friend": who is coming, the joining meter and the vote. The choices made in the
// admin area are one settings row. Every answer is a row of its own, named after the visitor's
// device, so answers given at the same moment never overwrite each other.
export const COMMUNITY_KEY = "community";
export const COMING_PREFIX = "coming:";
export const VOTE_PREFIX = "vote:";

export const MIN_OPTIONS = 2;
export const MAX_OPTIONS = 6;

const idField = z.string().regex(/^[a-z0-9]{6,40}$/u);
const dayField = z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/u, { message: "תאריך לא תקין" });

function wholeNumber(from: number, message: string): z.ZodNumber {
  return z.number({ message }).int({ message }).min(from, { message }).max(100_000, { message });
}

const optionSchema = z.object({
  id: idField,
  label: z.string().trim().max(80, { message: "שם הניגון ארוך מדי (עד 80 תווים)" }),
});

export type VoteOption = z.infer<typeof optionSchema>;

export const communitySchema = z.object({
  coming: z.object({
    on: z.boolean(),
    // The number of people from which the counter is shown.
    min: wholeNumber(2, "המספר שממנו מוצג המונה צריך להיות 2 או יותר"),
  }),
  invite: z.object({ on: z.boolean() }),
  meter: z.object({
    on: z.boolean(),
    what: z.enum(["subscribers", "coming"]),
    goal: wholeNumber(1, "היעד צריך להיות מספר גדול מאפס"),
    min: wholeNumber(0, "המינימום להצגת המד צריך להיות מספר"),
  }),
  vote: z.object({
    on: z.boolean(),
    // Changes when a new vote begins, so the old answers no longer count.
    round: z.union([z.literal(""), idField]),
    question: z.string().trim().max(120, { message: "השאלה ארוכה מדי (עד 120 תווים)" }),
    options: z.array(optionSchema).max(MAX_OPTIONS),
    // First and last day it is shown, in Israel; empty means no limit.
    from: dayField,
    until: dayField,
    // Whether visitors see how the vote stands.
    results: z.boolean(),
  }),
});

export type Community = z.infer<typeof communitySchema>;

export const DEFAULT_COMMUNITY: Community = {
  coming: { on: true, min: 10 },
  invite: { on: true },
  meter: { on: false, what: "subscribers", goal: 100, min: 20 },
  vote: {
    on: false,
    round: "",
    question: "איזה ניגון יפתח את המפגש?",
    options: [],
    from: "",
    until: "",
    results: false,
  },
};

export const communityInputSchema = communitySchema
  .refine((value) => !value.vote.on || value.vote.question.length > 0, {
    message: "כדי להציג את ההצבעה צריך לכתוב שאלה",
  })
  .refine(
    (value) =>
      !value.vote.on ||
      value.vote.options.filter((option) => option.label.length > 0).length >= MIN_OPTIONS,
    { message: "כדי להציג את ההצבעה צריך לפחות שני ניגונים" },
  )
  .refine(
    (value) =>
      value.vote.from.length === 0 ||
      value.vote.until.length === 0 ||
      value.vote.from <= value.vote.until,
    { message: "תאריך הסיום של ההצבעה מוקדם מתאריך ההתחלה" },
  );

export function parseCommunity(value: string | null): Community {
  if (value === null) {
    return DEFAULT_COMMUNITY;
  }
  try {
    const parsed = communitySchema.safeParse(JSON.parse(value));
    return parsed.success ? parsed.data : DEFAULT_COMMUNITY;
  } catch {
    return DEFAULT_COMMUNITY;
  }
}

export function comingPrefix(eventId: string): string {
  return `${COMING_PREFIX}${eventId}:`;
}

export function votePrefix(round: string): string {
  return `${VOTE_PREFIX}${round}:`;
}

export function voteIsOpen(vote: Community["vote"], now: Date): boolean {
  const today = israelDay(now);
  return (
    vote.on &&
    vote.round.length > 0 &&
    vote.options.length >= MIN_OPTIONS &&
    (vote.from.length === 0 || today >= vote.from) &&
    (vote.until.length === 0 || today <= vote.until)
  );
}

// ---- What a visitor's page receives. A number that is not to be shown never leaves the server. ----

export interface VoteChoice extends VoteOption {
  votes: number | null;
}

export interface PublicVote {
  round: string;
  question: string;
  options: Array<VoteChoice>;
}

export interface PublicMeter {
  what: "subscribers" | "coming";
  count: number;
  goal: number;
}

export interface PublicCommunity {
  // The event the "I'm coming" button is about; empty when there is none.
  event: string;
  coming: boolean;
  comingCount: number | null;
  invite: boolean;
  meter: PublicMeter | null;
  vote: PublicVote | null;
}

export const NO_COMMUNITY: PublicCommunity = {
  event: "",
  coming: false,
  comingCount: null,
  invite: false,
  meter: null,
  vote: null,
};

export function shownCount(count: number, min: number): number | null {
  return count >= min ? count : null;
}

// ---- What a visitor sends ----

const deviceField = z.string().regex(/^[a-f0-9]{32}$/u);

export const comingSchema = z.object({
  event: z.uuid(),
  device: deviceField,
  coming: z.boolean(),
});

export const ballotSchema = z.object({ round: idField, option: idField, device: deviceField });

// ---- A personal invitation. The names travel only inside the link, after the "#", a part the
// browser never sends to the server. ----

export interface Invite {
  from: string;
  fromMany: boolean;
  to: string;
  toMany: boolean;
}

const NAME_LENGTH = 60;

// Only letters, digits and simple marks, so a link cannot carry an address or a phishing line.
export function cleanName(name: string): string {
  return name
    .replaceAll(/[^\p{L}\p{M}\p{N} '"׳״,&-]/gu, "")
    .replaceAll(/\s+/gu, " ")
    .trim()
    .slice(0, NAME_LENGTH);
}

export function inviteLine(invite: Invite): string {
  const greeting = invite.to.length > 0 ? `${invite.to}, ` : "";
  const verb = invite.fromMany ? "מזמינים" : "מזמין";
  const whom = invite.toMany ? "אתכם" : "אותך";
  return `${greeting}${invite.from} ${verb} ${whom}`;
}

export function inviteHash(invite: Invite): string {
  const params = new URLSearchParams({
    from: cleanName(invite.from),
    to: cleanName(invite.to),
    many: `${invite.fromMany ? "1" : "0"}${invite.toMany ? "1" : "0"}`,
  });
  return `#${params.toString()}`;
}

export function parseInvite(hash: string): Invite | null {
  if (!hash.startsWith("#from=")) {
    return null;
  }
  const params = new URLSearchParams(hash.slice(1));
  const from = cleanName(params.get("from") ?? "");
  const many = params.get("many") ?? "";
  return from.length === 0
    ? null
    : {
        from,
        to: cleanName(params.get("to") ?? ""),
        fromMany: many.startsWith("1"),
        toMany: many.endsWith("1"),
      };
}

// ---- How awake the stage at the top of the page is: 0 on ordinary days, 4 on the day itself. ----

const DAY_MS = 24 * 60 * 60 * 1000;

export function stageEnergy(starts: Date, now: Date): number {
  const left = starts.getTime() - now.getTime();
  if (israelDay(starts) === israelDay(now)) {
    return 4;
  }
  if (left < 0 || left > 14 * DAY_MS) {
    return 0;
  }
  if (left > 7 * DAY_MS) {
    return 1;
  }
  return left > 2 * DAY_MS ? 2 : 3;
}
