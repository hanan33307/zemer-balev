import { changedTexts, DEFAULT_DESIGN, designSchema, emailStyle, parseDesign } from "@/lib/design";
import type { Design } from "@/lib/design";
import { createServerFn } from "@tanstack/react-start";
import { deleteCookie, getCookie, getRequestHeader, setCookie } from "@tanstack/react-start/server";

import { aboutSchema, DEFAULT_ABOUT } from "@/lib/about";
import type { AboutContent } from "@/lib/about";
import { aboutLibrarySchema, activeContent, libraryFor, singleVersion } from "@/lib/about-versions";
import type { AboutLibrary } from "@/lib/about-versions";
import { EVENT_IMAGE_PREFIX, eventPictureSchema, NOTICE_PREFIX } from "@/lib/event-page";
import { DEFAULT_FAQ, faqSchema, shownQuestions } from "@/lib/faq";
import {
  GALLERY_KEY,
  gallerySchema,
  newPhotoId,
  parseGallery,
  PHOTO_PREFIX,
  photoUploadSchema,
} from "@/lib/gallery";
import type { Photo } from "@/lib/gallery";
import {
  DEFAULT_PINNED,
  parsePinned,
  PINNED_KEY,
  pinnedInputSchema,
  shownPinned,
} from "@/lib/pinned";
import type { Pinned } from "@/lib/pinned";
import {
  DEFAULT_PROJECT,
  parseProject,
  PROJECT_KEY,
  projectInputSchema,
  shownProject,
} from "@/lib/project";
import type { Project } from "@/lib/project";
import type { FaqItem } from "@/lib/faq";
import type {
  EventRow,
  MessageRow,
  SubscriberRow,
  TestimonialRow,
  VideoRow,
} from "@/lib/db.server";
import {
  adminCodeSchema,
  adminPraiseSchema,
  bulkEmailSchema,
  eventSchema,
  handledSchema,
  idSchema,
  approvalSchema,
  messageSchema,
  rsvpSchema,
  songRequestSchema,
  testimonialSchema,
  unsubscribeSchema,
  videoSchema,
  videoShortSchema,
} from "@/lib/schemas";

import {
  ballotSchema,
  COMMUNITY_KEY,
  comingPrefix,
  comingSchema,
  communityInputSchema,
  DEFAULT_COMMUNITY,
  NO_COMMUNITY,
  parseCommunity,
  shownCount,
  voteIsOpen,
  votePrefix,
} from "@/lib/community";
import type { Community, PublicCommunity, VoteChoice } from "@/lib/community";
import { fromRow, upcoming } from "@/lib/events";
import { archiveEntry, HISTORY_PREFIX, newestFirst, parseCampaign } from "@/lib/mail-history";
import type { MailCampaign } from "@/lib/mail-history";
import { allowAttempt, LIMITS } from "@/lib/rate-limit";
import { SITE } from "@/lib/site";
import { subscribeSchema } from "@/lib/subscribe";
import {
  EVENT_META_PREFIX,
  parseEventMeta,
  parseSeriesList,
  seriesIdSchema,
  seriesInputSchema,
  SERIES_KEY,
} from "@/lib/series";
import type { Series } from "@/lib/series";

// An event row together with its "important update" notice, when one is switched on.
export type PublicEvent = EventRow & {
  notice?: string;
  // The project it belongs to, the project's name and picture, and the colour it is shown in
  // (its own, else the project's). ownAccent is only the event's own, for editing.
  project?: string;
  projectName?: string;
  emblem?: string;
  accent?: string;
  ownAccent?: string;
};

export interface PublicData {
  about: AboutContent;
  faq: Array<FaqItem>;
  events: Array<PublicEvent>;
  videos: Array<VideoRow>;
  shorts: Array<string>;
  testimonials: Array<TestimonialRow>;
  photos: Array<Photo>;
  pinned: Pinned | null;
  project: Project | null;
  community: PublicCommunity;
  ready: boolean;
}

// How the answers stand now, for the admin area only.
export interface CommunityStats {
  nextTitle: string;
  coming: number;
  votes: Partial<Record<string, number>>;
}

export interface AdminData {
  community: Community;
  communityStats: CommunityStats;
  aboutVersions: AboutLibrary;
  seenPraise: Array<string>;
  about: AboutContent;
  faq: Array<FaqItem>;
  authorized: boolean;
  ready: boolean;
  messages: Array<MessageRow>;
  events: Array<PublicEvent>;
  videos: Array<VideoRow>;
  shorts: Array<string>;
  subscribers: Array<SubscriberRow>;
  testimonials: Array<TestimonialRow>;
  photos: Array<Photo>;
  pinned: Pinned;
  project: Project;
  series: Array<Series>;
  error: string;
}

export type { MailCampaign };

export interface SentMessage {
  id: string;
  rsvp: boolean;
  subject: string;
  body: string;
  sentAt: string;
  sentCount: number;
  comingCount: number;
  notComingCount: number;
}

export interface MailStatus {
  quota: number | null;
  quotaError: string;
  campaign: MailCampaign | null;
  history: Array<SentMessage>;
  coming: Array<string>;
  notComing: Array<string>;
}

export interface SendReport {
  ok: boolean;
  error: string;
  sentNow: number;
  quota: number | null;
}

export interface ActionResult {
  ok: boolean;
  error: string;
}

const NOT_READY = "מסד הנתונים עדיין לא מוכן. צריך ליצור את הטבלאות ב-Lovable.";
const DENIED = "אין הרשאה. נא להתחבר מחדש.";

const TOO_MANY = "יותר מדי ניסיונות כרגע. נסו שוב מאוחר יותר.";

// Counts one attempt by this visitor against the named limit.
async function allowed(name: keyof typeof LIMITS): Promise<boolean> {
  const { settingsStore } = await import("@/lib/rate-limit.server");
  const forwarded = getRequestHeader("x-forwarded-for")?.split(",")[0]?.trim();
  const address = getRequestHeader("cf-connecting-ip") ?? forwarded ?? "unknown";
  return allowAttempt(settingsStore, LIMITS[name], address);
}

function failureText(message: string): string {
  return message.includes("does not exist") || message.includes("schema cache")
    ? NOT_READY
    : "הפעולה נכשלה. נסו שוב.";
}

async function authorized(): Promise<boolean> {
  const { ADMIN_COOKIE, tokenIsValid } = await import("@/lib/admin.server");
  try {
    return await tokenIsValid(getCookie(ADMIN_COOKIE));
  } catch {
    return false;
  }
}

const CAMPAIGN_KEY = "update_campaign";

async function readCampaign(): Promise<MailCampaign | null> {
  const { appDb } = await import("@/lib/db.server");
  const { data, error } = await appDb()
    .from("site_settings")
    .select("value")
    .eq("key", CAMPAIGN_KEY)
    .maybeSingle();
  // A failed read must not look like "no message", or everyone would be sent to again.
  if (error !== null) {
    throw new Error(error.message);
  }
  return data === null ? null : parseCampaign(data.value);
}

async function writeCampaign(campaign: MailCampaign): Promise<void> {
  const { appDb } = await import("@/lib/db.server");
  await appDb()
    .from("site_settings")
    .upsert({ key: CAMPAIGN_KEY, value: JSON.stringify(campaign) });
}

// One settings row per answer, so two people answering at the same moment never overwrite each other.
function rsvpKey(campaignId: string, subscriberId: string): string {
  return `rsvp:${campaignId}:${subscriberId}`;
}

async function readAnswers(
  campaignId: string,
): Promise<{ coming: Array<string>; notComing: Array<string> }> {
  const coming: Array<string> = [];
  const notComing: Array<string> = [];
  if (campaignId.length === 0) {
    return { coming, notComing };
  }
  const { appDb } = await import("@/lib/db.server");
  const prefix = rsvpKey(campaignId, "");
  const { data, error } = await appDb()
    .from("site_settings")
    .select("key,value")
    .like("key", `${prefix}%`);
  if (error !== null) {
    return { coming, notComing };
  }
  for (const row of data) {
    const subscriberId = row.key.slice(prefix.length);
    if (row.value === "yes") {
      coming.push(subscriberId);
    } else {
      notComing.push(subscriberId);
    }
  }
  return { coming, notComing };
}

async function readHistory(): Promise<Array<SentMessage>> {
  const { appDb } = await import("@/lib/db.server");
  const { data, error } = await appDb()
    .from("site_settings")
    .select("value")
    .like("key", `${HISTORY_PREFIX}%`);
  if (error !== null) {
    return [];
  }
  const stored: Array<MailCampaign> = [];
  for (const row of data) {
    const campaign = parseCampaign(row.value);
    if (campaign !== null) {
      stored.push(campaign);
    }
  }
  // Answers keep arriving for old messages too, so they are counted afresh each time.
  return Promise.all(
    newestFirst(stored).map(async (campaign): Promise<SentMessage> => {
      const answers = await readAnswers(campaign.id);
      return {
        id: campaign.id,
        rsvp: campaign.rsvp,
        subject: campaign.subject,
        body: campaign.body,
        sentAt: campaign.sentAt,
        sentCount: campaign.sent.length,
        comingCount: answers.coming.length,
        notComingCount: answers.notComing.length,
      };
    }),
  );
}

const ABOUT_KEY = "about";

// The text saved from the admin area, or the built-in one when nothing valid was saved.
async function readAbout(): Promise<AboutContent> {
  try {
    const { appDb } = await import("@/lib/db.server");
    const { data, error } = await appDb()
      .from("site_settings")
      .select("value")
      .eq("key", ABOUT_KEY)
      .maybeSingle();
    if (error !== null || data === null) {
      return DEFAULT_ABOUT;
    }
    const parsed = aboutSchema.safeParse(JSON.parse(data.value));
    return parsed.success ? parsed.data : DEFAULT_ABOUT;
  } catch {
    return DEFAULT_ABOUT;
  }
}

const ABOUT_VERSIONS_KEY = "about_versions";

async function readAboutLibrary(live: AboutContent): Promise<AboutLibrary> {
  const { appDb } = await import("@/lib/db.server");
  const { data, error } = await appDb()
    .from("site_settings")
    .select("value")
    .eq("key", ABOUT_VERSIONS_KEY)
    .maybeSingle();
  return libraryFor(error === null && data !== null ? data.value : null, live);
}

// Saves all the wordings, and puts the chosen one on the site.
export const saveAboutLibrary = createServerFn({ method: "POST" })
  .validator(aboutLibrarySchema)
  .handler(async ({ data }): Promise<ActionResult> => {
    if (!(await authorized())) {
      return { ok: false, error: DENIED };
    }
    const live = activeContent(data);
    const { appDb } = await import("@/lib/db.server");
    try {
      const { error } = await appDb()
        .from("site_settings")
        .upsert({ key: ABOUT_VERSIONS_KEY, value: JSON.stringify(data) });
      if (error !== null) {
        return { ok: false, error: failureText(error.message) };
      }
      const shown = await appDb()
        .from("site_settings")
        .upsert({ key: ABOUT_KEY, value: JSON.stringify(live) });
      if (shown.error !== null) {
        return { ok: false, error: failureText(shown.error.message) };
      }
      return { ok: true, error: "" };
    } catch {
      return { ok: false, error: NOT_READY };
    }
  });

const DESIGN_KEY = "design";

// Texts, logo, buttons and order as saved from the admin area, over the original ones.
async function readDesign(): Promise<Design> {
  try {
    const { appDb } = await import("@/lib/db.server");
    const { data, error } = await appDb()
      .from("site_settings")
      .select("value")
      .eq("key", DESIGN_KEY)
      .maybeSingle();
    return error === null && data !== null ? parseDesign(data.value) : DEFAULT_DESIGN;
  } catch {
    return DEFAULT_DESIGN;
  }
}

export const loadDesign = createServerFn({ method: "GET" }).handler((): Promise<Design> =>
  readDesign(),
);

export const saveDesign = createServerFn({ method: "POST" })
  .validator(designSchema)
  .handler(async ({ data }): Promise<ActionResult> => {
    if (!(await authorized())) {
      return { ok: false, error: DENIED };
    }
    const { appDb } = await import("@/lib/db.server");
    try {
      const value = JSON.stringify({ ...data, texts: changedTexts(data.texts) });
      const { error } = await appDb().from("site_settings").upsert({ key: DESIGN_KEY, value });
      if (error !== null) {
        return { ok: false, error: failureText(error.message) };
      }
      return { ok: true, error: "" };
    } catch {
      return { ok: false, error: NOT_READY };
    }
  });

const FAQ_KEY = "faq";

// The questions saved from the admin area, or the built-in ones when nothing valid was saved.
async function readFaq(): Promise<Array<FaqItem>> {
  try {
    const { appDb } = await import("@/lib/db.server");
    const { data, error } = await appDb()
      .from("site_settings")
      .select("value")
      .eq("key", FAQ_KEY)
      .maybeSingle();
    if (error !== null || data === null) {
      return DEFAULT_FAQ;
    }
    const parsed = faqSchema.safeParse(JSON.parse(data.value));
    return parsed.success ? parsed.data.items : DEFAULT_FAQ;
  } catch {
    return DEFAULT_FAQ;
  }
}

export const saveFaq = createServerFn({ method: "POST" })
  .validator(faqSchema)
  .handler(async ({ data }): Promise<ActionResult> => {
    if (!(await authorized())) {
      return { ok: false, error: DENIED };
    }
    const { appDb } = await import("@/lib/db.server");
    try {
      const { error } = await appDb()
        .from("site_settings")
        .upsert({ key: FAQ_KEY, value: JSON.stringify(data) });
      if (error !== null) {
        return { ok: false, error: failureText(error.message) };
      }
      return { ok: true, error: "" };
    } catch {
      return { ok: false, error: NOT_READY };
    }
  });

// One settings row per vertical video, so marking one never overwrites another.
const SHORT_PREFIX = "short:";

async function readShorts(): Promise<Array<string>> {
  try {
    const { appDb } = await import("@/lib/db.server");
    const { data, error } = await appDb()
      .from("site_settings")
      .select("key")
      .like("key", `${SHORT_PREFIX}%`)
      .eq("value", "yes");
    return error === null ? data.map((row) => row.key.slice(SHORT_PREFIX.length)) : [];
  } catch {
    return [];
  }
}

export const setVideoShort = createServerFn({ method: "POST" })
  .validator(videoShortSchema)
  .handler(async ({ data }): Promise<ActionResult> => {
    if (!(await authorized())) {
      return { ok: false, error: DENIED };
    }
    const { appDb } = await import("@/lib/db.server");
    try {
      const { error } = await appDb()
        .from("site_settings")
        .upsert({ key: `${SHORT_PREFIX}${data.youtubeId}`, value: data.short ? "yes" : "no" });
      if (error !== null) {
        return { ok: false, error: failureText(error.message) };
      }
      return { ok: true, error: "" };
    } catch {
      return { ok: false, error: NOT_READY };
    }
  });

async function readGallery(): Promise<Array<Photo>> {
  try {
    const { appDb } = await import("@/lib/db.server");
    const { data, error } = await appDb()
      .from("site_settings")
      .select("value")
      .eq("key", GALLERY_KEY)
      .maybeSingle();
    return error === null && data !== null ? parseGallery(data.value) : [];
  } catch {
    return [];
  }
}

async function readProject(): Promise<Project> {
  try {
    const { appDb } = await import("@/lib/db.server");
    const { data, error } = await appDb()
      .from("site_settings")
      .select("value")
      .eq("key", PROJECT_KEY)
      .maybeSingle();
    return error === null && data !== null ? parseProject(data.value) : DEFAULT_PROJECT;
  } catch {
    return DEFAULT_PROJECT;
  }
}

// Saves the project explanation. A new picture is kept as a photo of its own; the old one is deleted.
export const saveProject = createServerFn({ method: "POST" })
  .validator(projectInputSchema)
  .handler(async ({ data }): Promise<ActionResult> => {
    if (!(await authorized())) {
      return { ok: false, error: DENIED };
    }
    const { appDb } = await import("@/lib/db.server");
    try {
      const db = appDb();
      const before = (await readProject()).image;
      let image = data.keepImage ? before : "";
      if (data.picture.length > 0) {
        image = newPhotoId();
        const stored = await db
          .from("site_settings")
          .upsert({ key: `${PHOTO_PREFIX}${image}`, value: data.picture });
        if (stored.error !== null) {
          return { ok: false, error: failureText(stored.error.message) };
        }
      }
      const { keepImage: _keep, picture: _picture, ...fields } = data;
      const { error } = await db
        .from("site_settings")
        .upsert({ key: PROJECT_KEY, value: JSON.stringify({ ...fields, image }) });
      if (error !== null) {
        return { ok: false, error: failureText(error.message) };
      }
      if (before.length > 0 && before !== image) {
        await db.from("site_settings").delete().eq("key", `${PHOTO_PREFIX}${before}`);
      }
      return { ok: true, error: "" };
    } catch {
      return { ok: false, error: NOT_READY };
    }
  });

async function readPinned(): Promise<Pinned> {
  try {
    const { appDb } = await import("@/lib/db.server");
    const { data, error } = await appDb()
      .from("site_settings")
      .select("value")
      .eq("key", PINNED_KEY)
      .maybeSingle();
    return error === null && data !== null ? parsePinned(data.value) : DEFAULT_PINNED;
  } catch {
    return DEFAULT_PINNED;
  }
}

// Saves the pinned post. A new picture is kept as a photo of its own; the old one is deleted.
export const savePinned = createServerFn({ method: "POST" })
  .validator(pinnedInputSchema)
  .handler(async ({ data }): Promise<ActionResult> => {
    if (!(await authorized())) {
      return { ok: false, error: DENIED };
    }
    const { appDb } = await import("@/lib/db.server");
    try {
      const db = appDb();
      const before = (await readPinned()).image;
      let image = data.keepImage ? before : "";
      if (data.picture.length > 0) {
        image = newPhotoId();
        const stored = await db
          .from("site_settings")
          .upsert({ key: `${PHOTO_PREFIX}${image}`, value: data.picture });
        if (stored.error !== null) {
          return { ok: false, error: failureText(stored.error.message) };
        }
      }
      const { keepImage: _keep, picture: _picture, ...fields } = data;
      const { error } = await db
        .from("site_settings")
        .upsert({ key: PINNED_KEY, value: JSON.stringify({ ...fields, image }) });
      if (error !== null) {
        return { ok: false, error: failureText(error.message) };
      }
      if (before.length > 0 && before !== image) {
        await db.from("site_settings").delete().eq("key", `${PHOTO_PREFIX}${before}`);
      }
      return { ok: true, error: "" };
    } catch {
      return { ok: false, error: NOT_READY };
    }
  });

// Keeps a new picture, then puts it first in the gallery.
export const uploadPhoto = createServerFn({ method: "POST" })
  .validator(photoUploadSchema)
  .handler(async ({ data }): Promise<ActionResult> => {
    if (!(await authorized())) {
      return { ok: false, error: DENIED };
    }
    const { appDb } = await import("@/lib/db.server");
    try {
      const stored = await appDb()
        .from("site_settings")
        .upsert({ key: `${PHOTO_PREFIX}${data.id}`, value: data.picture });
      if (stored.error !== null) {
        return { ok: false, error: failureText(stored.error.message) };
      }
      const photos = await readGallery();
      const next = [{ id: data.id, caption: data.caption, hidden: false }, ...photos];
      const listed = await appDb()
        .from("site_settings")
        .upsert({ key: GALLERY_KEY, value: JSON.stringify({ photos: next.slice(0, 300) }) });
      if (listed.error !== null) {
        return { ok: false, error: failureText(listed.error.message) };
      }
      return { ok: true, error: "" };
    } catch {
      return { ok: false, error: NOT_READY };
    }
  });

// Saves the order, captions and what is shown; pictures taken off the list are deleted.
export const saveGallery = createServerFn({ method: "POST" })
  .validator(gallerySchema)
  .handler(async ({ data }): Promise<ActionResult> => {
    if (!(await authorized())) {
      return { ok: false, error: DENIED };
    }
    const { appDb } = await import("@/lib/db.server");
    try {
      const before = await readGallery();
      const { error } = await appDb()
        .from("site_settings")
        .upsert({ key: GALLERY_KEY, value: JSON.stringify(data) });
      if (error !== null) {
        return { ok: false, error: failureText(error.message) };
      }
      const kept = new Set(data.photos.map((photo) => photo.id));
      const removed = before.filter((photo) => !kept.has(photo.id));
      if (removed.length > 0) {
        await appDb()
          .from("site_settings")
          .delete()
          .in(
            "key",
            removed.map((photo) => `${PHOTO_PREFIX}${photo.id}`),
          );
      }
      return { ok: true, error: "" };
    } catch {
      return { ok: false, error: NOT_READY };
    }
  });

async function readSeries(): Promise<Array<Series>> {
  try {
    const { appDb } = await import("@/lib/db.server");
    const { data, error } = await appDb()
      .from("site_settings")
      .select("value")
      .eq("key", SERIES_KEY)
      .maybeSingle();
    return error === null && data !== null ? parseSeriesList(data.value) : [];
  } catch {
    return [];
  }
}

// Each event row together with its update notice, its project and the colour it is shown in.
async function withNotices(rows: Array<EventRow>): Promise<Array<PublicEvent>> {
  try {
    const { appDb } = await import("@/lib/db.server");
    const db = appDb();
    const [noticeRows, metaRows, series] = await Promise.all([
      db.from("site_settings").select("key,value").like("key", `${NOTICE_PREFIX}%`),
      db.from("site_settings").select("key,value").like("key", `${EVENT_META_PREFIX}%`),
      readSeries(),
    ]);
    if (noticeRows.error !== null) {
      return rows;
    }
    const notices = new Map(
      noticeRows.data.map((row) => [row.key.slice(NOTICE_PREFIX.length), row.value]),
    );
    const metas = new Map(
      metaRows.error === null
        ? metaRows.data.map((row) => [row.key.slice(EVENT_META_PREFIX.length), row.value])
        : [],
    );
    return rows.map((row) => {
      const meta = parseEventMeta(metas.get(row.id) ?? null);
      const project = series.find((item) => item.id === meta.project);
      return {
        ...row,
        notice: notices.get(row.id) ?? "",
        project: project?.id ?? "",
        projectName: project?.name ?? "",
        emblem: project?.emblem ?? "",
        accent: meta.accent.length > 0 ? meta.accent : (project?.accent ?? ""),
        ownAccent: meta.accent,
      };
    });
  } catch {
    return rows;
  }
}

// ---- Friend brings friend: coming, the meter and the vote ----

async function readCommunity(): Promise<Community> {
  try {
    const { appDb } = await import("@/lib/db.server");
    const { data, error } = await appDb()
      .from("site_settings")
      .select("value")
      .eq("key", COMMUNITY_KEY)
      .maybeSingle();
    return error === null && data !== null ? parseCommunity(data.value) : DEFAULT_COMMUNITY;
  } catch {
    return DEFAULT_COMMUNITY;
  }
}

// How many answers begin with this name. Only the number leaves the database, not the rows.
async function countAnswers(prefix: string, value: string): Promise<number> {
  const { appDb } = await import("@/lib/db.server");
  const { count, error } = await appDb()
    .from("site_settings")
    .select("key", { count: "exact", head: true })
    .like("key", `${prefix}%`)
    .eq("value", value);
  return error === null ? (count ?? 0) : 0;
}

async function countSubscribers(): Promise<number> {
  const { appDb } = await import("@/lib/db.server");
  const { count, error } = await appDb()
    .from("update_subscribers")
    .select("id", { count: "exact", head: true });
  return error === null ? (count ?? 0) : 0;
}

function countComing(eventId: string): Promise<number> {
  return eventId.length === 0 ? Promise.resolve(0) : countAnswers(comingPrefix(eventId), "yes");
}

function nextEvent(rows: ReadonlyArray<EventRow>): { id: string; title: string } | undefined {
  const [next] = upcoming(
    rows.flatMap((row) => (row.published ? [fromRow(row)] : [])),
    new Date(),
  );
  return next;
}

function countVotes(vote: Community["vote"]): Promise<Array<{ id: string; votes: number }>> {
  return Promise.all(
    vote.options.map(async ({ id }) => ({
      id,
      votes: await countAnswers(votePrefix(vote.round), id),
    })),
  );
}

// The choices as visitors see them; the votes are left out unless the owner shows them.
async function voteChoices(vote: Community["vote"]): Promise<Array<VoteChoice>> {
  const counts = vote.results ? await countVotes(vote) : [];
  return vote.options.map((option) => ({
    ...option,
    votes: vote.results ? (counts.find((item) => item.id === option.id)?.votes ?? 0) : null,
  }));
}

async function publicCommunity(eventId: string): Promise<PublicCommunity> {
  try {
    const { coming, invite, meter, vote } = await readCommunity();
    const comingNeeded = coming.on || (meter.on && meter.what === "coming");
    const [comingNow, joined, options] = await Promise.all([
      comingNeeded ? countComing(eventId) : 0,
      meter.on && meter.what === "subscribers" ? countSubscribers() : 0,
      voteIsOpen(vote, new Date()) ? voteChoices(vote) : null,
    ]);
    const metered = meter.what === "coming" ? comingNow : joined;
    return {
      event: eventId,
      coming: coming.on,
      comingCount: coming.on ? shownCount(comingNow, coming.min) : null,
      invite: invite.on,
      meter:
        meter.on && metered >= meter.min
          ? { what: meter.what, count: metered, goal: meter.goal }
          : null,
      vote: options === null ? null : { round: vote.round, question: vote.question, options },
    };
  } catch {
    return NO_COMMUNITY;
  }
}

async function readStats(
  community: Community,
  rows: ReadonlyArray<EventRow>,
): Promise<CommunityStats> {
  const next = nextEvent(rows);
  const [coming, votes] = await Promise.all([
    countComing(next?.id ?? ""),
    community.vote.round.length === 0 ? [] : countVotes(community.vote),
  ]);
  return {
    nextTitle: next?.title ?? "",
    coming,
    votes: Object.fromEntries(votes.map((item) => [item.id, item.votes])),
  };
}

export const loadEventCommunity = createServerFn({ method: "GET" })
  .validator(idSchema)
  .handler(({ data }): Promise<PublicCommunity> => publicCommunity(data.id));

// Saves the choices. When a new vote was started, the answers to the old one are removed.
export const saveCommunity = createServerFn({ method: "POST" })
  .validator(communityInputSchema)
  .handler(async ({ data }): Promise<ActionResult> => {
    if (!(await authorized())) {
      return { ok: false, error: DENIED };
    }
    const { appDb } = await import("@/lib/db.server");
    try {
      const { round } = (await readCommunity()).vote;
      const { error } = await appDb()
        .from("site_settings")
        .upsert({ key: COMMUNITY_KEY, value: JSON.stringify(data) });
      if (error !== null) {
        return { ok: false, error: failureText(error.message) };
      }
      if (round.length > 0 && round !== data.vote.round) {
        await appDb()
          .from("site_settings")
          .delete()
          .like("key", `${votePrefix(round)}%`);
      }
      return { ok: true, error: "" };
    } catch {
      return { ok: false, error: NOT_READY };
    }
  });

export interface ComingResult extends ActionResult {
  count: number | null;
}

// "I'm coming" from one device, or taking it back. Only for an event that is still ahead.
export const setComing = createServerFn({ method: "POST" })
  .validator(comingSchema)
  .handler(async ({ data }): Promise<ComingResult> => {
    if (!(await allowed("coming"))) {
      return { ok: false, error: TOO_MANY, count: null };
    }
    const { appDb } = await import("@/lib/db.server");
    try {
      const db = appDb();
      const { coming } = await readCommunity();
      const found = await db
        .from("site_events")
        .select("starts")
        .eq("id", data.event)
        .eq("published", true)
        .maybeSingle();
      const ahead =
        found.error === null &&
        found.data !== null &&
        new Date(found.data.starts).getTime() > Date.now();
      if (!coming.on || !ahead) {
        return { ok: false, error: "אי אפשר לאשר הגעה לאירוע הזה כרגע.", count: null };
      }
      const key = `${comingPrefix(data.event)}${data.device}`;
      const { error } = data.coming
        ? await db.from("site_settings").upsert({ key, value: "yes" })
        : await db.from("site_settings").delete().eq("key", key);
      if (error !== null) {
        return { ok: false, error: failureText(error.message), count: null };
      }
      return { ok: true, error: "", count: shownCount(await countComing(data.event), coming.min) };
    } catch {
      return { ok: false, error: NOT_READY, count: null };
    }
  });

export interface VoteResult extends ActionResult {
  options: Array<VoteChoice>;
}

export const sendVote = createServerFn({ method: "POST" })
  .validator(ballotSchema)
  .handler(async ({ data }): Promise<VoteResult> => {
    if (!(await allowed("vote"))) {
      return { ok: false, error: TOO_MANY, options: [] };
    }
    const { appDb } = await import("@/lib/db.server");
    try {
      const { vote } = await readCommunity();
      const known = vote.options.some((option) => option.id === data.option);
      if (!voteIsOpen(vote, new Date()) || vote.round !== data.round || !known) {
        return { ok: false, error: "ההצבעה השתנתה או נסגרה. נא לרענן את העמוד.", options: [] };
      }
      const { error } = await appDb()
        .from("site_settings")
        .upsert({ key: `${votePrefix(vote.round)}${data.device}`, value: data.option });
      if (error !== null) {
        return { ok: false, error: failureText(error.message), options: [] };
      }
      return { ok: true, error: "", options: await voteChoices(vote) };
    } catch {
      return { ok: false, error: NOT_READY, options: [] };
    }
  });

// One published event, for its own page.
export const loadPublicEvent = createServerFn({ method: "GET" })
  .validator(idSchema)
  .handler(async ({ data }): Promise<PublicEvent | null> => {
    try {
      const { appDb } = await import("@/lib/db.server");
      const result = await appDb()
        .from("site_events")
        .select("*")
        .eq("id", data.id)
        .eq("published", true)
        .maybeSingle();
      if (result.error !== null || result.data === null) {
        return null;
      }
      const [event] = await withNotices([result.data]);
      return event ?? null;
    } catch {
      return null;
    }
  });

export const loadPublicData = createServerFn({ method: "GET" }).handler(
  async (): Promise<PublicData> => {
    const { appDb } = await import("@/lib/db.server");
    try {
      const db = appDb();
      const [
        about,
        faq,
        shorts,
        photos,
        pinned,
        project,
        eventsResult,
        videosResult,
        praiseResult,
      ] = await Promise.all([
        readAbout(),
        readFaq(),
        readShorts(),
        readGallery(),
        readPinned(),
        readProject(),
        db
          .from("site_events")
          .select("*")
          .eq("published", true)
          .order("starts", { ascending: true }),
        db
          .from("site_videos")
          .select("*")
          .eq("published", true)
          .order("sort_order", { ascending: true }),
        db
          .from("site_testimonials")
          .select("*")
          .eq("approved", true)
          .order("created_at", { ascending: false }),
      ]);
      if (eventsResult.error !== null || videosResult.error !== null) {
        return {
          about: DEFAULT_ABOUT,
          faq: DEFAULT_FAQ,
          events: [],
          videos: [],
          shorts: [],
          testimonials: [],
          photos: [],
          pinned: null,
          project: null,
          community: NO_COMMUNITY,
          ready: false,
        };
      }
      const next = nextEvent(eventsResult.data);
      return {
        about,
        faq: shownQuestions(faq),
        events: await withNotices(eventsResult.data),
        videos: videosResult.data,
        shorts,
        testimonials: praiseResult.error === null ? praiseResult.data : [],
        photos: photos.filter((photo) => !photo.hidden),
        pinned: shownPinned(pinned, new Date()),
        project: shownProject(project),
        community: await publicCommunity(next?.id ?? ""),
        ready: true,
      };
    } catch {
      return {
        about: DEFAULT_ABOUT,
        faq: DEFAULT_FAQ,
        events: [],
        videos: [],
        shorts: [],
        testimonials: [],
        photos: [],
        pinned: null,
        project: null,
        community: NO_COMMUNITY,
        ready: false,
      };
    }
  },
);

export const sendTestimonial = createServerFn({ method: "POST" })
  .validator(testimonialSchema)
  .handler(async ({ data }): Promise<ActionResult> => {
    if (!(await allowed("praise"))) {
      return { ok: false, error: TOO_MANY };
    }
    const { appDb } = await import("@/lib/db.server");
    try {
      const { error } = await appDb()
        .from("site_testimonials")
        .insert({
          name: data.name,
          role: data.role.length > 0 ? data.role : null,
          quote: data.quote,
          approved: false,
        });
      if (error !== null) {
        return { ok: false, error: failureText(error.message) };
      }
      return { ok: true, error: "" };
    } catch {
      return { ok: false, error: NOT_READY };
    }
  });

// Marks a praise as dealt with, so one that was left off the site stops counting as waiting.
const SEEN_PREFIX = "praise-seen:";

async function markSeen(id: string): Promise<void> {
  const { appDb } = await import("@/lib/db.server");
  await appDb()
    .from("site_settings")
    .upsert({ key: `${SEEN_PREFIX}${id}`, value: "yes" });
}

async function readSeen(): Promise<Array<string>> {
  const { appDb } = await import("@/lib/db.server");
  const { data, error } = await appDb()
    .from("site_settings")
    .select("key")
    .like("key", `${SEEN_PREFIX}%`);
  return error === null ? data.map((row) => row.key.slice(SEEN_PREFIX.length)) : [];
}

export const saveTestimonial = createServerFn({ method: "POST" })
  .validator(adminPraiseSchema)
  .handler(async ({ data }): Promise<ActionResult> => {
    if (!(await authorized())) {
      return { ok: false, error: DENIED };
    }
    const { appDb } = await import("@/lib/db.server");
    const id = data.id ?? globalThis.crypto.randomUUID();
    const row = {
      name: data.name,
      role: data.role.length > 0 ? data.role : null,
      quote: data.quote,
      approved: data.approved,
    };
    try {
      const table = appDb().from("site_testimonials");
      const { error } =
        data.id === null
          ? await table.insert({ id, ...row })
          : await table.update(row).eq("id", id);
      if (error !== null) {
        return { ok: false, error: failureText(error.message) };
      }
      await markSeen(id);
      return { ok: true, error: "" };
    } catch {
      return { ok: false, error: NOT_READY };
    }
  });

export const approveTestimonial = createServerFn({ method: "POST" })
  .validator(approvalSchema)
  .handler(async ({ data }): Promise<ActionResult> => {
    if (!(await authorized())) {
      return { ok: false, error: DENIED };
    }
    const { appDb } = await import("@/lib/db.server");
    try {
      const { error } = await appDb()
        .from("site_testimonials")
        .update({ approved: data.approved })
        .eq("id", data.id);
      if (error !== null) {
        return { ok: false, error: failureText(error.message) };
      }
      await markSeen(data.id);
      return { ok: true, error: "" };
    } catch {
      return { ok: false, error: NOT_READY };
    }
  });

export const deleteTestimonial = createServerFn({ method: "POST" })
  .validator(idSchema)
  .handler(async ({ data }): Promise<ActionResult> => {
    if (!(await authorized())) {
      return { ok: false, error: DENIED };
    }
    const { appDb } = await import("@/lib/db.server");
    try {
      const { error } = await appDb().from("site_testimonials").delete().eq("id", data.id);
      if (error !== null) {
        return { ok: false, error: failureText(error.message) };
      }
      return { ok: true, error: "" };
    } catch {
      return { ok: false, error: NOT_READY };
    }
  });

function notifyBody(fields: Array<[string, string]>): string {
  const lines: Array<string> = [];
  for (const [label, value] of fields) {
    if (value.length > 0) {
      lines.push(`${label}: ${value}`);
    }
  }
  return lines.join("\n");
}

export const sendMessage = createServerFn({ method: "POST" })
  .validator(messageSchema)
  .handler(async ({ data }): Promise<ActionResult> => {
    if (!(await allowed("message"))) {
      return { ok: false, error: TOO_MANY };
    }
    const { appDb } = await import("@/lib/db.server");
    try {
      const { error } = await appDb()
        .from("site_messages")
        .insert({
          name: data.name,
          phone: data.phone,
          email: data.email.length > 0 ? data.email : null,
          kind: data.kind.length > 0 ? data.kind : null,
          body: data.body,
        });
      if (error !== null) {
        return { ok: false, error: failureText(error.message) };
      }
      if (await allowed("notify")) {
        const { notifyNewMessage } = await import("@/lib/email-relay.server");
        await notifyNewMessage(
          data.kind.length > 0 ? `הודעה חדשה מהאתר — ${data.kind}` : "הודעה חדשה מהאתר",
          notifyBody([
            ["שם", data.name],
            ["טלפון", data.phone],
            ["מייל", data.email],
            ["תוכן", data.body],
          ]),
          SITE.url,
        );
      }
      return { ok: true, error: "" };
    } catch {
      return { ok: false, error: NOT_READY };
    }
  });

export const sendSongRequest = createServerFn({ method: "POST" })
  .validator(songRequestSchema)
  .handler(async ({ data }): Promise<ActionResult> => {
    if (!(await allowed("song"))) {
      return { ok: false, error: TOO_MANY };
    }
    const { appDb } = await import("@/lib/db.server");
    try {
      const { error } = await appDb()
        .from("site_messages")
        .insert({
          name: data.name.length > 0 ? data.name : null,
          phone: null,
          kind: "בקשת שיר",
          body: data.song,
        });
      if (error !== null) {
        return { ok: false, error: failureText(error.message) };
      }
      return { ok: true, error: "" };
    } catch {
      return { ok: false, error: NOT_READY };
    }
  });

export const subscribeToUpdates = createServerFn({ method: "POST" })
  .validator(subscribeSchema)
  .handler(async ({ data }): Promise<ActionResult> => {
    if (!(await allowed("subscribe"))) {
      return { ok: false, error: TOO_MANY };
    }
    const { appDb } = await import("@/lib/db.server");
    try {
      // The same address may sign up only once, whatever its letter case. The browser can't read
      // the rows, and the answer from ilike is narrowed again because it matches by pattern.
      const found = await appDb()
        .from("update_subscribers")
        .select("email")
        .ilike("email", data.email.replaceAll(/[\\%_]/gu, String.raw`\$&`));
      if (found.error !== null) {
        return { ok: false, error: failureText(found.error.message) };
      }
      const wanted = data.email.toLowerCase();
      if (found.data.some((row) => row.email?.toLowerCase() === wanted)) {
        return { ok: false, error: "כתובת המייל הזו כבר רשומה לעדכונים." };
      }
      const { error } = await appDb()
        .from("update_subscribers")
        .insert({ name: data.name, email: data.email });
      if (error !== null) {
        return { ok: false, error: failureText(error.message) };
      }
      return { ok: true, error: "" };
    } catch {
      return { ok: false, error: NOT_READY };
    }
  });

export const adminLogin = createServerFn({ method: "POST" })
  .validator(adminCodeSchema)
  .handler(async ({ data }): Promise<ActionResult> => {
    const { ADMIN_COOKIE, adminCodeIsSet, codeMatches, cookieOptions, sessionToken } =
      await import("@/lib/admin.server");
    if (!adminCodeIsSet()) {
      return {
        ok: false,
        error:
          "קוד הניהול לא הוגדר. ב-Lovable: Settings ← Secrets ← להוסיף סוד בשם ADMIN_CODE, ואז Publish.",
      };
    }
    if (!(await allowed("login"))) {
      return { ok: false, error: TOO_MANY };
    }
    try {
      if (!(await codeMatches(data.code))) {
        return { ok: false, error: "קוד שגוי" };
      }
      setCookie(ADMIN_COOKIE, await sessionToken(), cookieOptions);
      return { ok: true, error: "" };
    } catch {
      return { ok: false, error: "ההתחברות נכשלה. נסו שוב." };
    }
  });

export const adminLogout = createServerFn({ method: "POST" }).handler(
  async (): Promise<ActionResult> => {
    const { ADMIN_COOKIE } = await import("@/lib/admin.server");
    deleteCookie(ADMIN_COOKIE, { path: "/" });
    return { ok: true, error: "" };
  },
);

export const loadAdminData = createServerFn({ method: "GET" }).handler(
  async (): Promise<AdminData> => {
    const empty: AdminData = {
      about: DEFAULT_ABOUT,
      aboutVersions: singleVersion(DEFAULT_ABOUT),
      seenPraise: [],
      community: DEFAULT_COMMUNITY,
      communityStats: { nextTitle: "", coming: 0, votes: {} },
      faq: DEFAULT_FAQ,
      authorized: false,
      ready: false,
      messages: [],
      events: [],
      videos: [],
      shorts: [],
      subscribers: [],
      testimonials: [],
      photos: [],
      pinned: DEFAULT_PINNED,
      project: DEFAULT_PROJECT,
      series: [],
      error: "",
    };
    if (!(await authorized())) {
      return empty;
    }
    const { appDb } = await import("@/lib/db.server");
    try {
      const db = appDb();
      const [messages, events, videos, subscribers, praise] = await Promise.all([
        db.from("site_messages").select("*").order("created_at", { ascending: false }),
        db.from("site_events").select("*").order("starts", { ascending: true }),
        db.from("site_videos").select("*").order("sort_order", { ascending: true }),
        db.from("update_subscribers").select("*").order("created_at", { ascending: false }),
        db.from("site_testimonials").select("*").order("created_at", { ascending: false }),
      ]);
      if (messages.error !== null || events.error !== null || videos.error !== null) {
        return { ...empty, authorized: true, error: NOT_READY };
      }
      const about = await readAbout();
      const community = await readCommunity();
      return {
        community,
        communityStats: await readStats(community, events.data),
        about,
        aboutVersions: await readAboutLibrary(about),
        seenPraise: await readSeen(),
        faq: await readFaq(),
        authorized: true,
        ready: true,
        messages: messages.data,
        events: await withNotices(events.data),
        videos: videos.data,
        shorts: await readShorts(),
        subscribers: subscribers.error === null ? subscribers.data : [],
        testimonials: praise.error === null ? praise.data : [],
        photos: await readGallery(),
        pinned: await readPinned(),
        project: await readProject(),
        series: await readSeries(),
        error: "",
      };
    } catch {
      return { ...empty, authorized: true, error: NOT_READY };
    }
  },
);

export const saveEvent = createServerFn({ method: "POST" })
  .validator(eventSchema)
  .handler(async ({ data }): Promise<ActionResult & { id?: string }> => {
    if (!(await authorized())) {
      return { ok: false, error: DENIED };
    }
    const { appDb } = await import("@/lib/db.server");
    const row = {
      title: data.title,
      kicker: data.kicker,
      description: data.description,
      starts: new Date(data.starts).toISOString(),
      date_label: data.dateLabel,
      time_label: data.timeLabel,
      doors: data.doors,
      venue: data.venue,
      address: data.address,
      city: data.city,
      price: data.price,
      lineup: data.lineup,
      note: data.note,
      published: data.published,
    };
    try {
      const db = appDb();
      const id = data.id ?? crypto.randomUUID();
      const { error } =
        data.id === null
          ? await db.from("site_events").insert({ id, ...row })
          : await db.from("site_events").update(row).eq("id", data.id);
      if (error !== null) {
        return { ok: false, error: failureText(error.message) };
      }
      const metaKey = `${EVENT_META_PREFIX}${id}`;
      const meta =
        data.project.length > 0 || data.accent.length > 0
          ? await db.from("site_settings").upsert({
              key: metaKey,
              value: JSON.stringify({ project: data.project, accent: data.accent }),
            })
          : await db.from("site_settings").delete().eq("key", metaKey);
      if (meta.error !== null) {
        return { ok: false, error: failureText(meta.error.message) };
      }
      const key = `${NOTICE_PREFIX}${id}`;
      const noted =
        data.notice.length > 0
          ? await db.from("site_settings").upsert({ key, value: data.notice })
          : await db.from("site_settings").delete().eq("key", key);
      if (noted.error !== null) {
        return { ok: false, error: failureText(noted.error.message) };
      }
      return { ok: true, error: "", id };
    } catch {
      return { ok: false, error: NOT_READY };
    }
  });

// The invitation picture is drawn in the admin's browser and kept for the event's link.
export const saveEventPicture = createServerFn({ method: "POST" })
  .validator(eventPictureSchema)
  .handler(async ({ data }): Promise<ActionResult> => {
    if (!(await authorized())) {
      return { ok: false, error: DENIED };
    }
    const { appDb } = await import("@/lib/db.server");
    try {
      const { error } = await appDb()
        .from("site_settings")
        .upsert({ key: `${EVENT_IMAGE_PREFIX}${data.id}`, value: data.picture });
      return error === null
        ? { ok: true, error: "" }
        : { ok: false, error: failureText(error.message) };
    } catch {
      return { ok: false, error: NOT_READY };
    }
  });

// Saves one project (a new one when it has no id). A new picture is kept as a photo of its own.
export const saveSeries = createServerFn({ method: "POST" })
  .validator(seriesInputSchema)
  .handler(async ({ data }): Promise<ActionResult & { id?: string; changed?: number }> => {
    if (!(await authorized())) {
      return { ok: false, error: DENIED };
    }
    const { appDb } = await import("@/lib/db.server");
    try {
      const db = appDb();
      const list = await readSeries();
      const id = data.id ?? newPhotoId();
      const before = list.find((item) => item.id === id)?.emblem ?? "";
      let emblem = data.keepEmblem ? before : "";
      if (data.picture.length > 0) {
        emblem = newPhotoId();
        const stored = await db
          .from("site_settings")
          .upsert({ key: `${PHOTO_PREFIX}${emblem}`, value: data.picture });
        if (stored.error !== null) {
          return { ok: false, error: failureText(stored.error.message) };
        }
      }
      const { keepEmblem: _keep, picture: _picture, applyTo, ...fields } = data;
      const one: Series = { ...fields, id, emblem };
      const next = list.some((item) => item.id === id)
        ? list.map((item) => (item.id === id ? one : item))
        : [...list, one];
      const { error } = await db
        .from("site_settings")
        .upsert({ key: SERIES_KEY, value: JSON.stringify(next) });
      if (error !== null) {
        return { ok: false, error: failureText(error.message) };
      }
      if (before.length > 0 && before !== emblem) {
        await db.from("site_settings").delete().eq("key", `${PHOTO_PREFIX}${before}`);
      }
      let changed = 0;
      if (applyTo !== "none") {
        const metas = await db
          .from("site_settings")
          .select("key,value")
          .like("key", `${EVENT_META_PREFIX}%`);
        const ids = (metas.error === null ? metas.data : [])
          .filter((row) => parseEventMeta(row.value).project === id)
          .map((row) => row.key.slice(EVENT_META_PREFIX.length));
        if (ids.length > 0) {
          let update = db
            .from("site_events")
            .update({
              kicker: one.kicker,
              description: one.description,
              time_label: one.timeLabel,
              doors: one.doors,
              venue: one.venue,
              address: one.address,
              city: one.city,
              price: one.price,
              lineup: one.lineup,
              note: one.note,
            })
            .in("id", ids);
          if (applyTo === "future") {
            update = update.gte("starts", new Date().toISOString());
          }
          const done = await update.select("id");
          if (done.error !== null) {
            return { ok: false, error: failureText(done.error.message) };
          }
          changed = done.data.length;
        }
      }
      return { ok: true, error: "", id, changed };
    } catch {
      return { ok: false, error: NOT_READY };
    }
  });

// Removes a project. Its events stay, as regular events.
export const deleteSeries = createServerFn({ method: "POST" })
  .validator(seriesIdSchema)
  .handler(async ({ data }): Promise<ActionResult> => {
    if (!(await authorized())) {
      return { ok: false, error: DENIED };
    }
    const { appDb } = await import("@/lib/db.server");
    try {
      const db = appDb();
      const list = await readSeries();
      const gone = list.find((item) => item.id === data.id);
      const { error } = await db.from("site_settings").upsert({
        key: SERIES_KEY,
        value: JSON.stringify(list.filter((item) => item.id !== data.id)),
      });
      if (error !== null) {
        return { ok: false, error: failureText(error.message) };
      }
      if (gone !== undefined && gone.emblem.length > 0) {
        await db.from("site_settings").delete().eq("key", `${PHOTO_PREFIX}${gone.emblem}`);
      }
      return { ok: true, error: "" };
    } catch {
      return { ok: false, error: NOT_READY };
    }
  });

export const deleteEvent = createServerFn({ method: "POST" })
  .validator(idSchema)
  .handler(async ({ data }): Promise<ActionResult> => {
    if (!(await authorized())) {
      return { ok: false, error: DENIED };
    }
    const { appDb } = await import("@/lib/db.server");
    try {
      const { error } = await appDb().from("site_events").delete().eq("id", data.id);
      if (error !== null) {
        return { ok: false, error: failureText(error.message) };
      }
      await appDb()
        .from("site_settings")
        .delete()
        .in("key", [
          `${EVENT_IMAGE_PREFIX}${data.id}`,
          `${NOTICE_PREFIX}${data.id}`,
          `${EVENT_META_PREFIX}${data.id}`,
        ]);
      await appDb()
        .from("site_settings")
        .delete()
        .like("key", `${comingPrefix(data.id)}%`);
      return { ok: true, error: "" };
    } catch {
      return { ok: false, error: NOT_READY };
    }
  });

export const saveVideo = createServerFn({ method: "POST" })
  .validator(videoSchema)
  .handler(async ({ data }): Promise<ActionResult> => {
    if (!(await authorized())) {
      return { ok: false, error: DENIED };
    }
    const { appDb } = await import("@/lib/db.server");
    const row = {
      title: data.title,
      youtube_id: data.youtubeId,
      sort_order: data.sortOrder,
      published: data.published,
    };
    try {
      const db = appDb();
      const { error } =
        data.id === null
          ? await db.from("site_videos").insert(row)
          : await db.from("site_videos").update(row).eq("id", data.id);
      if (error !== null) {
        return { ok: false, error: failureText(error.message) };
      }
      return { ok: true, error: "" };
    } catch {
      return { ok: false, error: NOT_READY };
    }
  });

export const deleteVideo = createServerFn({ method: "POST" })
  .validator(idSchema)
  .handler(async ({ data }): Promise<ActionResult> => {
    if (!(await authorized())) {
      return { ok: false, error: DENIED };
    }
    const { appDb } = await import("@/lib/db.server");
    try {
      const { error } = await appDb().from("site_videos").delete().eq("id", data.id);
      if (error !== null) {
        return { ok: false, error: failureText(error.message) };
      }
      return { ok: true, error: "" };
    } catch {
      return { ok: false, error: NOT_READY };
    }
  });

export const markMessage = createServerFn({ method: "POST" })
  .validator(handledSchema)
  .handler(async ({ data }): Promise<ActionResult> => {
    if (!(await authorized())) {
      return { ok: false, error: DENIED };
    }
    const { appDb } = await import("@/lib/db.server");
    try {
      const { error } = await appDb()
        .from("site_messages")
        .update({ handled: data.handled })
        .eq("id", data.id);
      if (error !== null) {
        return { ok: false, error: failureText(error.message) };
      }
      return { ok: true, error: "" };
    } catch {
      return { ok: false, error: NOT_READY };
    }
  });

export const deleteMessage = createServerFn({ method: "POST" })
  .validator(idSchema)
  .handler(async ({ data }): Promise<ActionResult> => {
    if (!(await authorized())) {
      return { ok: false, error: DENIED };
    }
    const { appDb } = await import("@/lib/db.server");
    try {
      const { error } = await appDb().from("site_messages").delete().eq("id", data.id);
      if (error !== null) {
        return { ok: false, error: failureText(error.message) };
      }
      return { ok: true, error: "" };
    } catch {
      return { ok: false, error: NOT_READY };
    }
  });

export const deleteSubscriber = createServerFn({ method: "POST" })
  .validator(idSchema)
  .handler(async ({ data }): Promise<ActionResult> => {
    if (!(await authorized())) {
      return { ok: false, error: DENIED };
    }
    const { appDb } = await import("@/lib/db.server");
    try {
      const { error } = await appDb().from("update_subscribers").delete().eq("id", data.id);
      if (error !== null) {
        return { ok: false, error: failureText(error.message) };
      }
      return { ok: true, error: "" };
    } catch {
      return { ok: false, error: NOT_READY };
    }
  });

function sendFailure(error: string): SendReport {
  return { ok: false, error, sentNow: 0, quota: null };
}

export const loadMailStatus = createServerFn({ method: "GET" }).handler(
  async (): Promise<MailStatus> => {
    if (!(await authorized())) {
      return {
        quota: null,
        quotaError: DENIED,
        campaign: null,
        history: [],
        coming: [],
        notComing: [],
      };
    }
    const { relayQuota } = await import("@/lib/email-relay.server");
    const quota = await relayQuota();
    const campaign = await readCampaign().catch(() => null);
    const answers = await readAnswers(campaign === null ? "" : campaign.id).catch(() => ({
      coming: [],
      notComing: [],
    }));
    const history = await readHistory().catch(() => []);
    return { quota: quota.remaining, quotaError: quota.error, campaign, history, ...answers };
  },
);

// Puts the current message into the history, so the next one starts from an empty form.
export const closeCampaign = createServerFn({ method: "POST" }).handler(
  async (): Promise<ActionResult> => {
    if (!(await authorized())) {
      return { ok: false, error: DENIED };
    }
    const { appDb } = await import("@/lib/db.server");
    try {
      const current = await readCampaign();
      const entry = current === null ? null : archiveEntry(current, new Date().toISOString());
      if (entry !== null) {
        const id = entry.id === "" ? globalThis.crypto.randomUUID() : entry.id;
        const { error } = await appDb()
          .from("site_settings")
          .upsert({ key: `${HISTORY_PREFIX}${id}`, value: JSON.stringify({ ...entry, id }) });
        // Nothing is cleared unless the copy was saved.
        if (error !== null) {
          return { ok: false, error: failureText(error.message) };
        }
      }
      const { error } = await appDb().from("site_settings").delete().eq("key", CAMPAIGN_KEY);
      return error === null
        ? { ok: true, error: "" }
        : { ok: false, error: failureText(error.message) };
    } catch {
      return { ok: false, error: NOT_READY };
    }
  },
);

// Sends one separate email per chosen subscriber, each with its own unsubscribe link. Whoever was
// already sent to in the current campaign is skipped, and the relay stops when the daily quota ends.
export const sendUpdateEmail = createServerFn({ method: "POST" })
  .validator(bulkEmailSchema)
  .handler(async ({ data }): Promise<SendReport> => {
    if (!(await authorized())) {
      return sendFailure(DENIED);
    }
    const { appDb } = await import("@/lib/db.server");
    try {
      const { data: rows, error } = await appDb().from("update_subscribers").select("id,email");
      if (error !== null) {
        return sendFailure(failureText(error.message));
      }
      const previous = await readCampaign();
      const alreadySent = new Set(previous === null ? [] : previous.sent);
      const chosen = new Set(data.ids);
      const { unsubscribeSignature, rsvpSignature, relayQuota, sendIndividualEmails } =
        await import("@/lib/email-relay.server");
      if (data.withRsvp) {
        const relay = await relayQuota();
        if (relay.ok && !relay.supportsRsvp) {
          return sendFailure(
            "הסקריפט בגוגל עדיין בגרסה ישנה ולא מכיר את כפתורי אישור ההגעה. צריך לעדכן אותו, או להסיר את הסימון.",
          );
        }
      }
      const campaignId =
        previous !== null && previous.id.length > 0 ? previous.id : globalThis.crypto.randomUUID();
      const origin = SITE.url;
      const targets: Array<{ id: string; email: string }> = [];
      for (const row of rows) {
        if (
          row.email !== null &&
          row.email.length > 0 &&
          chosen.has(row.id) &&
          !alreadySent.has(row.id)
        ) {
          targets.push({ id: row.id, email: row.email });
        }
      }
      const signatures = await Promise.all(targets.map((t) => unsubscribeSignature(t.id)));
      const rsvpSignatures = await Promise.all(targets.map((t) => rsvpSignature(campaignId, t.id)));
      const items: Array<{ email: string; unsubscribeUrl: string; rsvpUrl: string }> = [];
      const idByEmail = new Map<string, string>();
      targets.forEach((target, index) => {
        const signature = signatures[index];
        const answerSignature = rsvpSignatures[index];
        if (
          signature !== null &&
          signature !== undefined &&
          answerSignature !== null &&
          answerSignature !== undefined
        ) {
          items.push({
            email: target.email,
            unsubscribeUrl: `${origin}/unsubscribe?id=${target.id}&sig=${signature}`,
            rsvpUrl: data.withRsvp
              ? `${origin}/rsvp?c=${campaignId}&id=${target.id}&sig=${answerSignature}`
              : "",
          });
          idByEmail.set(target.email, target.id);
        }
      });
      if (items.length === 0) {
        return sendFailure("אין למי לשלוח: כולם כבר קיבלו את ההודעה, או שלא נבחרו נרשמים.");
      }
      const design = await readDesign();
      const result = await sendIndividualEmails(
        items,
        data.subject,
        data.body,
        origin,
        emailStyle(design.texts),
      );
      const sentIds: Array<string> = [];
      for (const email of result.sent) {
        const id = idByEmail.get(email);
        if (id !== undefined) {
          sentIds.push(id);
        }
      }
      if (sentIds.length > 0 || previous === null) {
        await writeCampaign({
          id: campaignId,
          rsvp: data.withRsvp || (previous !== null && previous.rsvp),
          subject: data.subject,
          body: data.body,
          sent: [...alreadySent, ...sentIds],
          sentAt: new Date().toISOString(),
        });
      }
      return {
        ok: result.ok,
        error: result.error,
        sentNow: sentIds.length,
        quota: result.remaining,
      };
    } catch {
      return sendFailure(NOT_READY);
    }
  });

export const answerRsvp = createServerFn({ method: "POST" })
  .validator(rsvpSchema)
  .handler(async ({ data }): Promise<ActionResult> => {
    const { rsvpSignatureIsValid } = await import("@/lib/email-relay.server");
    if (!(await rsvpSignatureIsValid(data.campaign, data.id, data.sig))) {
      return { ok: false, error: "הקישור לא תקין." };
    }
    const { appDb } = await import("@/lib/db.server");
    try {
      const { error } = await appDb()
        .from("site_settings")
        .upsert({ key: rsvpKey(data.campaign, data.id), value: data.answer });
      if (error !== null) {
        return { ok: false, error: failureText(error.message) };
      }
      return { ok: true, error: "" };
    } catch {
      return { ok: false, error: NOT_READY };
    }
  });

export const unsubscribeFromUpdates = createServerFn({ method: "POST" })
  .validator(unsubscribeSchema)
  .handler(async ({ data }): Promise<ActionResult> => {
    const { unsubscribeSignatureIsValid } = await import("@/lib/email-relay.server");
    if (!(await unsubscribeSignatureIsValid(data.id, data.sig))) {
      return { ok: false, error: "הקישור לא תקין או שפג תוקפו." };
    }
    const { appDb } = await import("@/lib/db.server");
    try {
      const { error } = await appDb().from("update_subscribers").delete().eq("id", data.id);
      if (error !== null) {
        return { ok: false, error: failureText(error.message) };
      }
      return { ok: true, error: "" };
    } catch {
      return { ok: false, error: NOT_READY };
    }
  });
