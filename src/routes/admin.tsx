import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  CircleCheck,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  LogOut,
  Mail,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Trash2,
  Video as VideoIcon,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ReactElement, SyntheticEvent } from "react";

import { AdminDashboard } from "@/components/site/admin-dashboard";
import { AboutPanel } from "@/components/site/about-panel";
import { useDesign } from "@/components/site/design-context";
import { CommunityPanel } from "@/components/site/community-panel";
import { DesignPanel } from "@/components/site/design-panel";
import { GalleryPanel } from "@/components/site/gallery-panel";
import { PinnedPanel } from "@/components/site/pinned-panel";
import { AccentPicker } from "@/components/site/accent-picker";
import { ProjectPanel } from "@/components/site/project-panel";
import { SeriesPanel } from "@/components/site/series-panel";
import { AdminMenu, AdminNav, SITE_TABS } from "@/components/site/admin-nav";
import { PraisePanel } from "@/components/site/praise-panel";
import { SiteTabs } from "@/components/site/site-tabs";
import { EmailPreview, EventPreview, VideosPreview } from "@/components/site/admin-previews";
import { PreviewButton } from "@/components/site/preview-button";
import type { AdminTab } from "@/components/site/admin-nav";
import { FaqPanel } from "@/components/site/faq-panel";
import { HebrewDateField } from "@/components/site/hebrew-date-field";
import { MailHistory } from "@/components/site/mail-history";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  adminLogin,
  adminLogout,
  closeCampaign,
  deleteEvent,
  deleteMessage,
  deleteSubscriber,
  deleteVideo,
  loadAdminData,
  loadMailStatus,
  markMessage,
  saveEvent,
  saveEventPicture,
  saveVideo,
  setVideoShort,
  sendUpdateEmail,
} from "@/lib/api";
import type { AdminData, MailStatus, PublicEvent } from "@/lib/api";
import { DEFAULT_ABOUT } from "@/lib/about";
import { singleVersion } from "@/lib/about-versions";
import { youtubeIdFromUrl, youtubeWatchUrl } from "@/lib/content";
import { DEFAULT_FAQ } from "@/lib/faq";
import { DEFAULT_COMMUNITY } from "@/lib/community";
import { DEFAULT_PINNED } from "@/lib/pinned";
import { DEFAULT_PROJECT } from "@/lib/project";
import type { MessageRow, SubscriberRow, VideoRow } from "@/lib/db.server";
import { DEFAULT_NOTICE, eventPath } from "@/lib/event-page";
import { fromRow } from "@/lib/events";
import { photoToDataUrl } from "@/lib/image-file";
import { highestNumber, NUMBER_MARK, weeksLater } from "@/lib/series";
import type { Series } from "@/lib/series";
import { drawEventImage } from "@/lib/share-image";
import { bulkEmailSchema, eventSchema, videoSchema } from "@/lib/schemas";
import { SITE } from "@/lib/site";

export const Route = createFileRoute("/admin")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: `ניהול · ${SITE.name}` },
      { name: "description", content: `ניהול התוכן והאירועים באתר ${SITE.name}.` },
      { property: "og:title", content: `ניהול · ${SITE.name}` },
      { property: "og:description", content: `ניהול התוכן והאירועים באתר ${SITE.name}.` },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

const EMPTY: AdminData = {
  community: DEFAULT_COMMUNITY,
  communityStats: { nextTitle: "", coming: 0, votes: {} },
  about: DEFAULT_ABOUT,
  aboutVersions: singleVersion(DEFAULT_ABOUT),
  seenPraise: [],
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

interface EventForm {
  labelTouched: boolean;
  id: string | null;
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
  lineup: string;
  note: string;
  published: boolean;
  notice: string;
  project: string;
  accent: string;
}

const BLANK_EVENT: EventForm = {
  labelTouched: false,
  id: null,
  title: "",
  kicker: "",
  description: "",
  starts: "",
  dateLabel: "",
  timeLabel: "",
  doors: "",
  venue: "",
  address: "",
  city: "",
  price: "",
  lineup: "",
  note: "",
  published: true,
  notice: "",
  project: "",
  accent: "",
};

function runThen(work: Promise<unknown>, after: () => void): void {
  void work.finally(after);
}

// Deleting cannot be undone, so it always asks first.
function confirmDelete(question: string): boolean {
  return globalThis.confirm(`${question} אי אפשר לבטל מחיקה.`);
}

function whenText(iso: string): string {
  return new Date(iso).toLocaleString("he-IL", {
    weekday: "long",
    day: "numeric",
    month: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function toLocalInput(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getFullYear())}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function eventToForm(row: PublicEvent): EventForm {
  return {
    id: row.id,
    labelTouched: true,
    title: row.title,
    kicker: row.kicker ?? "",
    description: row.description ?? "",
    starts: toLocalInput(row.starts),
    dateLabel: row.date_label ?? "",
    timeLabel: row.time_label ?? "",
    doors: row.doors ?? "",
    venue: row.venue ?? "",
    address: row.address ?? "",
    city: row.city ?? "",
    price: row.price ?? "",
    lineup: row.lineup ?? "",
    note: row.note ?? "",
    published: row.published,
    notice: row.notice ?? "",
    project: row.project ?? "",
    accent: row.ownAccent ?? "",
  };
}

// A copy to start from: not saved yet, not shown, and the date line follows the new date.
function copyOf(row: PublicEvent): EventForm {
  return { ...eventToForm(row), id: null, labelTouched: false, published: false, notice: "" };
}

// A new meeting of a project: every general detail comes from the project, the number is one
// above the highest so far, and the date follows the last meeting by the project's interval.
function fromSeries(item: Series, rows: ReadonlyArray<PublicEvent>): EventForm {
  const mine = rows.filter((row) => row.project === item.id);
  let last: PublicEvent | null = null;
  for (const row of mine) {
    if (last === null || new Date(row.starts).getTime() > new Date(last.starts).getTime()) {
      last = row;
    }
  }
  let starts = "";
  if (last !== null) {
    const day = weeksLater(new Date(last.starts), item.weeks);
    const [hours, minutes] = item.time.length > 0 ? item.time.split(":").map(Number) : [];
    if (hours !== undefined && minutes !== undefined) {
      day.setHours(hours, minutes, 0, 0);
    }
    starts = toLocalInput(day.toISOString());
  }
  const number = String(highestNumber(mine.map((row) => row.title)) + 1);
  return {
    ...BLANK_EVENT,
    title: item.title.replaceAll(NUMBER_MARK, number),
    kicker: item.kicker,
    description: item.description,
    starts,
    timeLabel: item.timeLabel,
    doors: item.doors,
    venue: item.venue,
    address: item.address,
    city: item.city,
    price: item.price,
    lineup: item.lineup,
    note: item.note,
    published: false,
    project: item.id,
  };
}

function Field({
  label,
  value,
  onChange,
  placeholder = "",
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}): ReactElement {
  return (
    <div className="grid gap-1.5">
      <Label>{label}</Label>
      <Input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => {
          onChange(e.target.value);
        }}
        className="h-11 bg-background"
      />
    </div>
  );
}

function Login({
  onDone,
  cookieBlocked,
}: {
  onDone: () => void;
  cookieBlocked: boolean;
}): ReactElement {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(ev: SyntheticEvent<HTMLFormElement>): Promise<void> {
    ev.preventDefault();
    setBusy(true);
    setError("");
    const result = await adminLogin({ data: { code } });
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onDone();
  }

  return (
    <div className="mx-auto mt-24 max-w-sm">
      <a
        href="/"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowRight className="size-4" />
        חזרה לאתר
      </a>
      <div className="rounded-3xl border border-border bg-card p-8 shadow-sm">
        <h1 className="text-center font-display text-2xl font-bold">אזור ניהול</h1>
        <p className="mt-1 text-center text-sm text-muted-foreground">{SITE.name}</p>
        <form
          onSubmit={(e) => {
            void submit(e);
          }}
          className="mt-6 grid gap-4"
        >
          <div className="grid gap-1.5">
            <Label htmlFor="code">קוד ניהול</Label>
            <Input
              id="code"
              type="password"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
              }}
              className="h-12 bg-background text-center"
              autoComplete="current-password"
            />
          </div>
          {error.length > 0 && (
            <p className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error}
            </p>
          )}
          {cookieBlocked && (
            <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm leading-relaxed">
              הקוד התקבל, אבל הדפדפן חסם את שמירת ההתחברות. זה קורה כשפותחים את אזור הניהול בתוך
              התצוגה המקדימה של Lovable. פתחו את כתובת האתר בלשונית רגילה בדפדפן, והוסיפו{" "}
              <span dir="ltr">/admin</span> בסוף.
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="h-12 rounded-xl bg-primary font-semibold text-primary-foreground disabled:opacity-60"
          >
            {busy ? "בודק…" : "כניסה"}
          </button>
        </form>
      </div>
    </div>
  );
}

const SONG_KIND = "בקשת שיר";

function MessagesPanel({
  messages,
  onChanged,
  emptyText,
}: {
  messages: Array<MessageRow>;
  onChanged: () => void;
  emptyText: string;
}): ReactElement {
  if (messages.length === 0) {
    return <p className="rounded-2xl bg-card p-6 text-muted-foreground">{emptyText}</p>;
  }
  return (
    <ul className="grid gap-3">
      {messages.map((m) => (
        <li
          key={m.id}
          className={
            m.handled
              ? "rounded-2xl border border-border/60 bg-card/60 p-5 opacity-70"
              : "rounded-2xl border border-neon/40 bg-card p-5"
          }
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-bold">
                {m.name !== null && m.name.length > 0 ? m.name : "ללא שם"}
              </p>
              <p className="text-sm text-muted-foreground">
                {m.phone !== null && m.phone.length > 0 ? (
                  <a href={`tel:${m.phone}`} dir="ltr" className="hover:text-primary">
                    {m.phone}
                  </a>
                ) : null}
                {m.email !== null && m.email.length > 0 ? (
                  <>
                    {m.phone !== null && m.phone.length > 0 ? " · " : ""}
                    <a href={`mailto:${m.email}`} dir="ltr" className="hover:text-primary">
                      {m.email}
                    </a>
                  </>
                ) : null}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {m.kind !== null && m.kind.length > 0 && (
                <span className="rounded-full bg-secondary px-3 py-1 text-xs">{m.kind}</span>
              )}
              <span className="text-xs text-muted-foreground">
                {new Date(m.created_at).toLocaleDateString("he-IL")}
              </span>
            </div>
          </div>
          <p className="mt-3 whitespace-pre-wrap leading-relaxed">{m.body}</p>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => {
                runThen(markMessage({ data: { id: m.id, handled: !m.handled } }), onChanged);
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-secondary px-4 text-sm font-medium"
            >
              <CircleCheck className="size-4" />
              {m.handled ? "סמן כלא טופל" : "סמן כטופל"}
            </button>
            <button
              type="button"
              onClick={() => {
                if (confirmDelete("למחוק את ההודעה?")) {
                  runThen(deleteMessage({ data: { id: m.id } }), onChanged);
                }
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-sm font-medium text-destructive hover:bg-destructive/10"
            >
              <Trash2 className="size-4" />
              מחיקה
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

const ROW_BUTTON =
  "inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-secondary px-4 text-sm";

// One event in the admin list, with what can be done with it.
function EventItem({
  row,
  onForm,
  onDelete,
}: {
  row: PublicEvent;
  onForm: (form: EventForm) => void;
  onDelete: () => void;
}): ReactElement {
  const place = [row.venue ?? "", row.city ?? ""].filter((part) => part.length > 0).join(", ");
  const color = row.accent ?? "";
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4">
      <div className="min-w-0">
        <p className="font-bold">{row.title}</p>
        <p className="text-sm text-muted-foreground">{whenText(row.starts)}</p>
        {place.length > 0 && <p className="text-sm text-muted-foreground">{place}</p>}
        <p className="mt-1.5 flex flex-wrap gap-1.5 empty:hidden">
          {(row.projectName ?? "").length > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-2 py-0.5 text-xs">
              <span
                aria-hidden="true"
                style={{ backgroundColor: color.length > 0 ? color : "#22d3ee" }}
                className="size-3 shrink-0 rounded-full"
              />
              {row.projectName}
            </span>
          )}
          {!row.published && (
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-950">
              מוסתר, לא מוצג באתר
            </span>
          )}
        </p>
      </div>
      <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap">
        <button
          type="button"
          onClick={() => {
            onForm(eventToForm(row));
          }}
          className={`${ROW_BUTTON} font-semibold`}
        >
          <Pencil className="size-4" />
          עריכה
        </button>
        <button
          type="button"
          onClick={() => {
            onForm(copyOf(row));
          }}
          className={ROW_BUTTON}
        >
          <Copy className="size-4" />
          שכפול
        </button>
        {row.published && (
          <a
            href={eventPath(row.id)}
            target="_blank"
            rel="noopener noreferrer"
            className={ROW_BUTTON}
          >
            <ExternalLink className="size-4" />
            עמוד האירוע
          </a>
        )}
        <button
          type="button"
          onClick={onDelete}
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full px-4 text-sm text-destructive hover:bg-destructive/10"
        >
          <Trash2 className="size-4" />
          מחיקה
        </button>
      </div>
    </li>
  );
}

function time(row: PublicEvent): number {
  return new Date(row.starts).getTime();
}

// The nearest event first; the ones that already took place apart, the latest first.
interface ByDate {
  ahead: Array<PublicEvent>;
  before: Array<PublicEvent>;
}

function splitByDate(events: ReadonlyArray<PublicEvent>): ByDate {
  const now = Date.now();
  const ahead = events.filter((row) => time(row) >= now);
  const before = events.filter((row) => time(row) < now);
  ahead.sort((a, b) => time(a) - time(b));
  before.sort((a, b) => time(b) - time(a));
  return { ahead, before };
}

function EventsPanel({
  events,
  series,
  onChanged,
}: {
  events: Array<PublicEvent>;
  series: Array<Series>;
  onChanged: () => void;
}): ReactElement {
  const design = useDesign();
  const [form, setForm] = useState<EventForm>(BLANK_EVENT);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const noticeRef = useRef<HTMLParagraphElement>(null);
  const { ahead, before } = splitByDate(events);

  function show(next: EventForm): void {
    setForm(next);
    setNotice("");
    setError("");
    setOpen(true);
  }

  function close(): void {
    setForm(BLANK_EVENT);
    setError("");
    setOpen(false);
  }

  // A new event goes back to empty; an edited one goes back to what is saved.
  function resetFields(): void {
    const saved = events.find((row) => row.id === form.id);
    show(saved === undefined ? BLANK_EVENT : eventToForm(saved));
  }

  // The form appears above the list, so bring it into view once it is on the page.
  useEffect(() => {
    if (open) {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [open, form.id]);

  // The list replaces a long form after saving, so show the message about it.
  useEffect(() => {
    if (notice.length > 0) {
      noticeRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [notice]);

  const projectOfForm = series.find((item) => item.id === form.project);
  const preview = {
    id: form.id ?? "preview",
    title: form.title,
    kicker: form.kicker,
    description: form.description,
    starts: form.starts.length > 0 ? new Date(form.starts).toISOString() : "",
    date_label: form.dateLabel,
    time_label: form.timeLabel,
    doors: form.doors,
    venue: form.venue,
    address: form.address,
    city: form.city,
    price: form.price,
    lineup: form.lineup,
    note: form.note,
    notice: form.notice,
    project: form.project,
    projectName: projectOfForm?.name ?? "",
    emblem: projectOfForm?.emblem ?? "",
    accent: form.accent.length > 0 ? form.accent : (projectOfForm?.accent ?? ""),
  };

  // The picture shown when the event's link is sent. The event is already saved, so a
  // failure here only means the link shows the logo.
  async function keepPicture(id: string): Promise<void> {
    try {
      const blob = await drawEventImage(fromRow({ ...preview, id }), design);
      if (blob !== null) {
        await saveEventPicture({ data: { id, picture: await photoToDataUrl(blob) } });
      }
    } catch {
      // Nothing to do; saving the event again draws it again.
    }
  }

  async function submit(ev: SyntheticEvent<HTMLFormElement>): Promise<void> {
    ev.preventDefault();
    setError("");
    // The field holds the owner's clock time; only the browser knows its zone, the server runs on UTC.
    const starts = form.starts.length > 0 ? new Date(form.starts).toISOString() : "";
    const parsed = eventSchema.safeParse({ ...form, starts });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "נא לבדוק את הפרטים");
      return;
    }
    setBusy(true);
    const result = await saveEvent({ data: parsed.data });
    if (!result.ok) {
      setBusy(false);
      setError(result.error);
      return;
    }
    if (result.id !== undefined) {
      await keepPicture(result.id);
    }
    setBusy(false);
    close();
    setNotice(
      form.published
        ? `"${form.title}" נשמר ומוצג באתר.`
        : `"${form.title}" נשמר, אבל עדיין מוסתר. כדי להציג אותו: עריכה, סימון "מוצג באתר" ושמירה.`,
    );
    onChanged();
  }

  function list(rows: ReadonlyArray<PublicEvent>): ReactElement {
    return (
      <ul className="mt-3 grid gap-3">
        {rows.map((row) => (
          <EventItem
            key={row.id}
            row={row}
            onForm={show}
            onDelete={() => {
              if (confirmDelete(`למחוק את האירוע "${row.title}"?`)) {
                runThen(deleteEvent({ data: { id: row.id } }), onChanged);
              }
            }}
          />
        ))}
      </ul>
    );
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      {notice.length > 0 && !open && (
        <p
          ref={noticeRef}
          role="status"
          className="rounded-xl bg-primary/10 px-4 py-3 text-sm font-semibold text-primary"
        >
          {notice}
        </p>
      )}
      {!open && (
        <SeriesPanel
          series={series}
          events={events}
          onChanged={() => {
            setNotice("");
            onChanged();
          }}
          onAdd={(item) => {
            show(fromSeries(item, events));
          }}
        />
      )}
      {!open && (
        <section>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-lg font-bold">
              {`אירועים קרובים (${String(ahead.length)})`}
            </h3>
            <button
              type="button"
              onClick={() => {
                show(BLANK_EVENT);
              }}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-primary px-4 text-sm font-semibold text-primary"
            >
              <Plus className="size-4" />
              אירוע רגיל (לא מפרויקט)
            </button>
          </div>
          {ahead.length === 0 ? (
            <p className="mt-3 rounded-2xl bg-card p-5 text-muted-foreground">
              אין כרגע אירוע קרוב. אפשר להוסיף מפגש מתוך פרויקט, או אירוע רגיל.
            </p>
          ) : (
            list(ahead)
          )}
        </section>
      )}
      {!open && before.length > 0 && (
        <details>
          <summary className="cursor-pointer font-display text-lg font-bold">
            {`אירועים שכבר היו (${String(before.length)})`}
          </summary>
          {list(before)}
        </details>
      )}
      {open && (
        <form
          ref={formRef}
          onSubmit={(e) => {
            void submit(e);
          }}
          className="rounded-3xl border border-border bg-card p-4 sm:p-6"
        >
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display text-lg font-bold">
              {form.id === null ? "הוספת אירוע" : "עריכת אירוע"}
            </h3>
            <button
              type="button"
              onClick={close}
              aria-label="סגירה"
              className="inline-flex size-10 items-center justify-center rounded-full border border-border"
            >
              <X className="size-5" />
            </button>
          </div>

          <fieldset className="mt-5 rounded-2xl border border-border p-4">
            <legend className="px-2 font-display font-bold">1. מה האירוע</legend>
            <div className="mt-4 grid gap-4">
              <Field
                label="שם האירוע (כותרת ראשית)"
                value={form.title}
                onChange={(v) => {
                  setForm({ ...form, title: v });
                }}
                placeholder="ערב שירה וזיצים"
              />
              <Field
                label="כותרת משנה (לא חובה)"
                value={form.kicker}
                onChange={(v) => {
                  setForm({ ...form, kicker: v });
                }}
                placeholder="ערב פתיחה"
              />
            </div>

            <div className="mt-4 grid gap-1.5">
              <Label>תיאור האירוע (לא חובה)</Label>
              <Textarea
                value={form.description}
                maxLength={600}
                rows={3}
                placeholder="נתאסף כולנו להודות ולהלל…"
                onChange={(e) => {
                  setForm({ ...form, description: e.target.value });
                }}
                className="bg-background"
              />
            </div>
          </fieldset>
          <fieldset className="mt-5 rounded-2xl border border-border p-4">
            <legend className="px-2 font-display font-bold">2. מתי</legend>
            <div>
              <HebrewDateField
                value={form.starts}
                onChange={(v) => {
                  setForm((prev) => ({ ...prev, starts: v }));
                }}
                onLabel={(label) => {
                  setForm((prev) => (prev.labelTouched ? prev : { ...prev, dateLabel: label }));
                }}
              />
            </div>

            <div className="mt-4 grid gap-1.5">
              <Label>תאריך להצגה באתר</Label>
              <Input
                value={form.dateLabel}
                maxLength={120}
                placeholder="מוצ״ש פרשת מקץ · ב׳ טבת · 12.12"
                onChange={(e) => {
                  setForm({ ...form, dateLabel: e.target.value, labelTouched: true });
                }}
                className="h-11 bg-background"
              />
              <p className="text-xs text-muted-foreground">
                מתמלא לבד מהתאריך שבחרתם. אפשר לערוך — למשל להוסיף שם פרשה.
              </p>
            </div>

            <div className="mt-4" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="טקסט שעה (אם עוד אין שעה)"
                value={form.timeLabel}
                onChange={(v) => {
                  setForm({ ...form, timeLabel: v });
                }}
                placeholder="השעה תפורסם בהמשך"
              />
              <Field
                label="פתיחת דלתות"
                value={form.doors}
                onChange={(v) => {
                  setForm({ ...form, doors: v });
                }}
                placeholder="20:00"
              />
            </div>
          </fieldset>
          <fieldset className="mt-5 rounded-2xl border border-border p-4">
            <legend className="px-2 font-display font-bold">3. איפה</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="שם המקום"
                value={form.venue}
                onChange={(v) => {
                  setForm({ ...form, venue: v });
                }}
              />
              <Field
                label="עיר"
                value={form.city}
                onChange={(v) => {
                  setForm({ ...form, city: v });
                }}
              />
              <Field
                label="כתובת מלאה (לוויז)"
                value={form.address}
                onChange={(v) => {
                  setForm({ ...form, address: v });
                }}
              />
            </div>
          </fieldset>
          <fieldset className="mt-5 rounded-2xl border border-border p-4">
            <legend className="px-2 font-display font-bold">4. כניסה והערות</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="מחיר כניסה"
                value={form.price}
                onChange={(v) => {
                  setForm({ ...form, price: v });
                }}
                placeholder="₪60"
              />
              <Field
                label="קהל יעד / משתתפים (מופרד בפסיק)"
                value={form.lineup}
                onChange={(v) => {
                  setForm({ ...form, lineup: v });
                }}
              />
              <Field
                label="הערה"
                value={form.note}
                onChange={(v) => {
                  setForm({ ...form, note: v });
                }}
                placeholder="פרטים נוספים יבואו בהמשך…"
              />
            </div>
          </fieldset>
          <fieldset className="mt-5 grid gap-4 rounded-2xl border border-border p-4">
            <legend className="px-2 font-display font-bold">5. פרויקט ועיצוב</legend>
            <div className="grid gap-1.5 sm:max-w-sm">
              <Label htmlFor="ev-project">שייך לפרויקט</Label>
              <select
                id="ev-project"
                value={form.project}
                onChange={(e) => {
                  setForm({ ...form, project: e.target.value });
                }}
                className="h-11 rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="">אירוע רגיל (לא שייך לפרויקט)</option>
                {series.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>
            <AccentPicker
              label="עיצוב מיוחד לאירוע הזה (צבע)"
              value={form.accent}
              emptyLabel={form.project.length > 0 ? "הצבע של הפרויקט" : "הצבע הרגיל של האתר"}
              onChange={(accent) => {
                setForm({ ...form, accent });
              }}
            />
          </fieldset>
          <fieldset className="mt-5 grid gap-3 rounded-2xl border border-border p-4">
            <legend className="px-2 font-display font-bold">6. פרסום</legend>
            <label className="flex items-center gap-2 font-semibold">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => {
                  setForm({ ...form, published: e.target.checked });
                }}
                className="size-5"
              />
              מוצג באתר
            </label>
            {!form.published && (
              <p className="text-sm text-muted-foreground">
                כל עוד לא מסומן, האירוע נשמר כטיוטה ורק אתם רואים אותו כאן.
              </p>
            )}
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.notice.length > 0}
                onChange={(e) => {
                  setForm({ ...form, notice: e.target.checked ? DEFAULT_NOTICE : "" });
                }}
                className="size-5"
              />
              הצגת הודעת "עדכון חשוב" בולטת (למשל כשהשתנו השעה או המקום)
            </label>
            {form.notice.length > 0 && (
              <Textarea
                value={form.notice}
                maxLength={200}
                rows={2}
                aria-label="נוסח הודעת העדכון"
                onChange={(e) => {
                  setForm({ ...form, notice: e.target.value });
                }}
                className="bg-background"
              />
            )}
          </fieldset>
          <button
            type="button"
            onClick={resetFields}
            className="mt-4 inline-flex h-11 items-center gap-2 rounded-xl border border-border px-5 text-sm font-medium"
          >
            <RotateCcw className="size-4" />
            {form.id === null ? "ניקוי כל השדות" : "ביטול השינויים"}
          </button>

          {/* Always in reach while filling a long form; the space on the left is for the
              accessibility button. */}
          <div className="sticky bottom-0 z-10 -mx-4 mt-4 -mb-4 grid gap-2 rounded-b-3xl border-t border-border bg-card p-3 pl-[4.5rem] sm:-mx-6 sm:-mb-6 sm:px-6">
            {error.length > 0 && (
              <p
                role="alert"
                className="rounded-xl bg-destructive/10 px-4 py-2 text-sm text-destructive"
              >
                {error}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={busy}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-3 font-semibold text-primary-foreground disabled:opacity-60 sm:px-6"
              >
                <Save className="size-4" />
                {busy ? "שומר…" : "שמירה"}
              </button>
              <PreviewButton
                title="תצוגה מקדימה של האירוע"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-neon/60 px-3 text-sm font-medium text-primary sm:px-5 sm:text-base"
              >
                <EventPreview row={preview} />
              </PreviewButton>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}

function VideosPanel({
  videos,
  shorts,
  onChanged,
}: {
  videos: Array<VideoRow>;
  shorts: Array<string>;
  onChanged: () => void;
}): ReactElement {
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [vertical, setVertical] = useState(false);
  const isShortLink = url.includes("/shorts/");
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const [open, setOpen] = useState(false);

  // The form appears above the list, so bring it into view once it is on the page.
  useEffect(() => {
    if (open) {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [open, editing]);

  function resetForm(): void {
    setTitle("");
    setUrl("");
    setVertical(false);
    setEditing(null);
    setError("");
    setOpen(false);
  }

  function startEdit(row: VideoRow): void {
    setTitle(row.title);
    setUrl(youtubeWatchUrl(row.youtube_id));
    setVertical(shorts.includes(row.youtube_id));
    setEditing(row.id);
    setError("");
    setOpen(true);
  }

  async function submit(ev: SyntheticEvent<HTMLFormElement>): Promise<void> {
    ev.preventDefault();
    setError("");
    const youtubeId = youtubeIdFromUrl(url);
    if (youtubeId === null) {
      setError("לא הצלחתי לזהות קישור יוטיוב תקין");
      return;
    }
    const current = videos.find((row) => row.id === editing);
    const parsed = videoSchema.safeParse({
      id: editing,
      title,
      youtubeId,
      sortOrder: current?.sort_order ?? videos.length,
      published: current?.published ?? true,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "נא לבדוק את הפרטים");
      return;
    }
    setBusy(true);
    let result = await saveVideo({ data: parsed.data });
    if (result.ok) {
      result = await setVideoShort({ data: { youtubeId, short: vertical || isShortLink } });
    }
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    resetForm();
    onChanged();
  }

  function move(index: number, direction: -1 | 1): void {
    const otherIndex = index + direction;
    const a = videos[index];
    const b = videos[otherIndex];
    if (a === undefined || b === undefined) {
      return;
    }
    void Promise.all([
      saveVideo({
        data: {
          id: a.id,
          title: a.title,
          youtubeId: a.youtube_id,
          sortOrder: b.sort_order,
          published: a.published,
        },
      }),
      saveVideo({
        data: {
          id: b.id,
          title: b.title,
          youtubeId: b.youtube_id,
          sortOrder: a.sort_order,
          published: b.published,
        },
      }),
    ]).then(() => {
      onChanged();
      return null;
    });
  }

  return (
    <div className="grid gap-6">
      {!open && (
        <button
          type="button"
          onClick={() => {
            resetForm();
            setOpen(true);
          }}
          className="inline-flex h-12 items-center justify-center gap-2 justify-self-start rounded-xl bg-primary px-6 font-semibold text-primary-foreground"
        >
          <Plus className="size-4" />
          הוספת סרטון חדש
        </button>
      )}
      {open && (
        <form
          ref={formRef}
          onSubmit={(e) => {
            void submit(e);
          }}
          className="rounded-3xl border border-border bg-card p-6"
        >
          <h3 className="font-display text-lg font-bold">
            {editing === null ? "הוספת סרטון מיוטיוב" : "עריכת סרטון"}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            מדביקים את הקישור המלא מיוטיוב — אני מזהה את הסרטון לבד.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="כותרת" value={title} onChange={setTitle} placeholder="זיץ חנוכה בצפת" />
            <Field
              label="קישור יוטיוב"
              value={url}
              onChange={setUrl}
              placeholder="https://www.youtube.com/watch?v=..."
            />
          </div>
          <label className="mt-4 flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={vertical || isShortLink}
              disabled={isShortLink}
              onChange={(e) => {
                setVertical(e.target.checked);
              }}
              className="size-4 accent-primary"
            />
            סרטון שורט (יוצג לאורך)
          </label>
          {error.length > 0 && (
            <p className="mt-4 rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error}
            </p>
          )}
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={busy}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-6 font-semibold text-primary-foreground disabled:opacity-60"
            >
              <VideoIcon className="size-4" />
              {busy ? "שומר…" : editing === null ? "הוספה" : "שמירת השינויים"}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="h-11 rounded-xl border border-border px-5 font-medium"
            >
              סגירה
            </button>
          </div>
        </form>
      )}

      <PreviewButton
        title="תצוגה מקדימה של אזור הסרטונים"
        label="תצוגה מקדימה של מה שמופיע באתר"
        className="inline-flex h-11 items-center gap-2 justify-self-start rounded-xl border border-neon/60 px-5 font-medium text-primary"
      >
        <VideosPreview rows={videos.filter((row) => row.published)} shorts={shorts} />
      </PreviewButton>
      <p className="text-sm text-muted-foreground">
        לכל סרטון בוחרים אם יוצג באתר. כשאף אחד לא מוצג, האתר מציג את הסרטונים הקבועים.
      </p>
      <p className="text-sm text-muted-foreground">
        סדר הסרטונים כאן הוא גם סדר ההופעה באתר. אפשר לשנות עם החצים.
      </p>
      <ul className="grid gap-3">
        {videos.map((row, i) => (
          <li
            key={row.id}
            className={`flex flex-wrap items-center gap-3 rounded-2xl bg-card p-3 ${row.published ? "" : "border border-dashed border-border"}`}
          >
            <div className="flex shrink-0 flex-col gap-1">
              <button
                type="button"
                onClick={() => {
                  move(i, -1);
                }}
                disabled={i === 0}
                aria-label={`הזזת ${row.title} למעלה`}
                className="rounded-lg p-1 text-muted-foreground hover:bg-secondary disabled:opacity-25"
              >
                <ChevronUp className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  move(i, 1);
                }}
                disabled={i === videos.length - 1}
                aria-label={`הזזת ${row.title} למטה`}
                className="rounded-lg p-1 text-muted-foreground hover:bg-secondary disabled:opacity-25"
              >
                <ChevronDown className="size-4" />
              </button>
            </div>
            <span className="mono-nums shrink-0 text-xs text-muted-foreground">
              {String(i + 1).padStart(2, "0")}
            </span>
            <img
              src={`https://img.youtube.com/vi/${row.youtube_id}/default.jpg`}
              alt=""
              className="h-14 w-24 shrink-0 rounded-lg object-cover"
            />
            <p className="min-w-32 flex-1 truncate font-medium">{row.title}</p>
            <button
              type="button"
              aria-pressed={row.published}
              onClick={() => {
                runThen(
                  saveVideo({
                    data: {
                      id: row.id,
                      title: row.title,
                      youtubeId: row.youtube_id,
                      sortOrder: row.sort_order,
                      published: !row.published,
                    },
                  }),
                  onChanged,
                );
              }}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium ${
                row.published
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border text-muted-foreground"
              }`}
            >
              {row.published ? "מוצג באתר ✓" : "מוסתר"}
            </button>
            <button
              type="button"
              aria-pressed={shorts.includes(row.youtube_id)}
              onClick={() => {
                runThen(
                  setVideoShort({
                    data: { youtubeId: row.youtube_id, short: !shorts.includes(row.youtube_id) },
                  }),
                  onChanged,
                );
              }}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium ${
                shorts.includes(row.youtube_id)
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border text-muted-foreground"
              }`}
            >
              {shorts.includes(row.youtube_id) ? "שורט ✓" : "סימון כשורט"}
            </button>
            <button
              type="button"
              onClick={() => {
                startEdit(row);
              }}
              aria-label={`עריכת ${row.title}`}
              className="shrink-0 rounded-full p-2 text-muted-foreground hover:bg-secondary"
            >
              <Pencil className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (confirmDelete(`למחוק את הסרטון "${row.title}"?`)) {
                  runThen(deleteVideo({ data: { id: row.id } }), onChanged);
                }
              }}
              aria-label={`מחיקת ${row.title}`}
              className="shrink-0 rounded-full p-2 text-destructive hover:bg-destructive/10"
            >
              <Trash2 className="size-4" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SubscribersPanel({
  rows,
  onChanged,
}: {
  rows: Array<SubscriberRow>;
  onChanged: () => void;
}): ReactElement {
  const [copied, setCopied] = useState(false);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [sendNote, setSendNote] = useState("");
  const [sendError, setSendError] = useState("");
  const [skipped, setSkipped] = useState<ReadonlySet<string>>(new Set());
  const [status, setStatus] = useState<MailStatus | null>(null);
  const [closing, setClosing] = useState(false);
  const [withRsvp, setWithRsvp] = useState(true);
  const [prefilled, setPrefilled] = useState(false);

  function reloadStatus(): void {
    void loadMailStatus().then(
      (next) => {
        setStatus(next);
        return null;
      },
      () => null,
    );
  }

  useEffect(() => {
    reloadStatus();
  }, []);

  // Bring back the subject and text of the campaign that is still being sent, once.
  useEffect(() => {
    if (!prefilled && status !== null) {
      setPrefilled(true);
      if (status.campaign !== null) {
        setSubject(status.campaign.subject);
        setBody(status.campaign.body);
        setWithRsvp(status.campaign.rsvp);
      }
    }
  }, [status, prefilled]);

  if (rows.length === 0) {
    return (
      <div className="grid gap-5">
        <p className="rounded-2xl bg-card p-6 text-muted-foreground">אין עדיין נרשמים.</p>
        {status !== null && <MailHistory items={status.history} />}
      </div>
    );
  }

  const sentSet: ReadonlySet<string> =
    status !== null && status.campaign !== null ? new Set(status.campaign.sent) : new Set();
  const quota = status === null ? null : status.quota;
  const withEmail = rows.filter((r) => r.email !== null && r.email.length > 0);
  const chosenRows = withEmail.filter((r) => !skipped.has(r.id) && !sentSet.has(r.id));
  const sentCount = withEmail.filter((r) => sentSet.has(r.id)).length;
  const notSentCount = withEmail.length - sentCount;
  const overQuota = quota !== null && chosenRows.length > quota;
  const sendRows = quota === null ? chosenRows : chosenRows.slice(0, quota);
  const addresses = chosenRows.map((r) => r.email ?? "").join(",");
  const showAnswers = status !== null && status.campaign !== null && status.campaign.rsvp;
  const coming: ReadonlySet<string> = new Set(showAnswers ? status.coming : []);
  const notComing: ReadonlySet<string> = new Set(showAnswers ? status.notComing : []);
  const comingCount = rows.filter((r) => coming.has(r.id)).length;
  const notComingCount = rows.filter((r) => notComing.has(r.id)).length;
  const waitingCount = withEmail.filter(
    (r) => sentSet.has(r.id) && !coming.has(r.id) && !notComing.has(r.id),
  ).length;

  function answerLabel(id: string): string {
    if (coming.has(id)) {
      return "אישר הגעה";
    }
    return notComing.has(id) ? "לא יגיע" : "עדיין לא הגיב";
  }

  function toggleOne(id: string): void {
    setSkipped((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  // Keep only the first N of the not-yet-sent subscribers ticked, so the batch fits today's quota.
  function pickWithinQuota(): void {
    if (quota === null) {
      return;
    }
    const keep = new Set<string>();
    for (const r of withEmail) {
      if (!sentSet.has(r.id) && keep.size < quota) {
        keep.add(r.id);
      }
    }
    setSkipped(new Set(withEmail.filter((r) => !keep.has(r.id)).map((r) => r.id)));
  }

  async function startNewCampaign(): Promise<void> {
    setSendNote("");
    setSendError("");
    setClosing(true);
    const result = await closeCampaign();
    setClosing(false);
    if (!result.ok) {
      setSendError(result.error);
      return;
    }
    setPrefilled(true);
    setSubject("");
    setBody("");
    setSkipped(new Set());
    setSendNote("אפשר לכתוב הודעה חדשה. ההודעה הקודמת, אם נשלחה, נמצאת בהיסטוריה.");
    reloadStatus();
  }

  function openMailApp(): void {
    const url = `mailto:?bcc=${encodeURIComponent(addresses)}&subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;
    globalThis.location.href = url;
  }

  async function sendFromSite(): Promise<void> {
    setSendError("");
    setSendNote("");
    const parsed = bulkEmailSchema.safeParse({
      withRsvp,
      ids: sendRows.map((r) => r.id),
      subject,
      body,
    });
    if (!parsed.success) {
      setSendError(parsed.error.issues[0]?.message ?? "נא לבדוק את הפרטים");
      return;
    }
    setSending(true);
    const result = await sendUpdateEmail({ data: parsed.data });
    setSending(false);
    reloadStatus();
    if (result.sentNow > 0) {
      setSendNote(
        `נשלחו ${String(result.sentNow)} מיילים. ${
          result.quota === null ? "" : `נשארו ${String(result.quota)} במכסה להיום.`
        }`,
      );
    }
    if (!result.ok) {
      setSendError(result.error);
    }
  }

  return (
    <div className="grid gap-5">
      <div className="grid gap-2 rounded-3xl border border-neon/40 bg-card p-5 sm:grid-cols-3">
        <div>
          <p className="text-xs text-muted-foreground">נשארו במכסה לשליחה היום</p>
          <p className="font-display text-3xl font-bold text-primary">
            {quota === null ? "—" : String(quota)}
          </p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">קיבלו את ההודעה הנוכחית</p>
          <p className="font-display text-3xl font-bold">{String(sentCount)}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">עוד לא קיבלו</p>
          <p className="font-display text-3xl font-bold">{String(notSentCount)}</p>
        </div>
        {status !== null && status.quotaError.length > 0 && (
          <p className="text-sm text-destructive sm:col-span-3">{status.quotaError}</p>
        )}
      </div>

      {showAnswers && (
        <div className="grid grid-cols-3 gap-2 rounded-3xl border border-border bg-card p-5 text-center">
          <div>
            <p className="text-xs text-muted-foreground">אישרו הגעה</p>
            <p className="font-display text-3xl font-bold text-primary">{String(comingCount)}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">לא יגיעו</p>
            <p className="font-display text-3xl font-bold">{String(notComingCount)}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">עדיין לא הגיבו</p>
            <p className="font-display text-3xl font-bold">{String(waitingCount)}</p>
          </div>
          <button
            type="button"
            onClick={reloadStatus}
            className="col-span-3 mx-auto mt-2 rounded-full border border-border px-4 py-1.5 text-sm font-medium"
          >
            רענון תשובות
          </button>
        </div>
      )}

      {withEmail.length > 0 && (
        <div className="rounded-3xl border border-border bg-card p-6">
          <h3 className="font-display text-lg font-bold">שליחת הודעה לנרשמים</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            כל נרשם מקבל מייל אישי עם קישור להסרה מהרשימה. מכסת השליחה היומית של גוגל מוגבלת, לכן
            אפשר לשלוח בכמה ימים: האתר זוכר למי כבר נשלח ומדלג עליהם.
          </p>

          <div className="mt-4 grid gap-4">
            <Field label="נושא" value={subject} onChange={setSubject} placeholder="ערב שירה קרוב" />
            <div className="grid gap-1.5">
              <Label>תוכן ההודעה</Label>
              <Textarea
                value={body}
                rows={6}
                placeholder="שלום, ביום חמישי הקרוב…"
                onChange={(e) => {
                  setBody(e.target.value);
                }}
                className="bg-background"
              />
            </div>
          </div>

          <label className="mt-4 flex items-center gap-3 text-sm font-medium">
            <input
              type="checkbox"
              className="size-5 accent-[var(--neon)]"
              checked={withRsvp}
              onChange={(e) => {
                setWithRsvp(e.target.checked);
              }}
            />
            להוסיף למייל כפתורי אישור הגעה
          </label>

          {overQuota && (
            <div className="mt-4 rounded-xl border border-neon/40 bg-primary/10 px-4 py-3 text-sm">
              <p>
                {`נבחרו ${String(chosenRows.length)} נרשמים אבל נשארו במכסה רק ${String(quota)}. ` +
                  `היום יישלחו רק ל-${String(sendRows.length)} הראשונים ברשימה, ואת היתר אפשר לשלוח מחר.`}
              </p>
              <button
                type="button"
                onClick={pickWithinQuota}
                className="mt-2 rounded-full border border-border px-3 py-1.5 font-medium"
              >
                {`סימון ${String(quota)} הראשונים בלבד`}
              </button>
            </div>
          )}

          <div className="mt-5 flex flex-wrap gap-2">
            <PreviewButton title="כך ייראה המייל">
              <EmailPreview subject={subject} body={body} withRsvp={withRsvp} />
            </PreviewButton>
            <button
              type="button"
              onClick={() => {
                void sendFromSite();
              }}
              disabled={
                sending ||
                sendRows.length === 0 ||
                subject.trim().length === 0 ||
                body.trim().length === 0
              }
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-6 font-semibold text-primary-foreground disabled:opacity-60"
            >
              <Mail className="size-4" />
              {sending ? "שולח…" : `שליחה מהאתר ל-${String(sendRows.length)} נרשמים`}
            </button>
            <button
              type="button"
              onClick={() => {
                void startNewCampaign();
              }}
              disabled={closing || sending}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border px-5 font-medium"
            >
              הודעה חדשה (איפוס מי שקיבל)
            </button>
            <button
              type="button"
              onClick={openMailApp}
              disabled={subject.trim().length === 0}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border px-5 font-medium disabled:opacity-60"
            >
              פתיחה בתוכנת המייל (גיבוי)
            </button>
            <button
              type="button"
              onClick={() => {
                void globalThis.navigator.clipboard.writeText(addresses).then(
                  () => {
                    setCopied(true);
                    return null;
                  },
                  () => null,
                );
              }}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border px-5 font-medium"
            >
              {copied ? "הכתובות הועתקו!" : "העתקת הכתובות"}
            </button>
          </div>

          {sendNote.length > 0 && (
            <p className="mt-4 rounded-xl bg-primary/10 px-4 py-3 text-sm font-medium text-primary">
              {sendNote}
            </p>
          )}
          {sendError.length > 0 && (
            <p className="mt-4 rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {sendError}
            </p>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-medium">{`נבחרו ${String(chosenRows.length)} מתוך ${String(notSentCount)} שעוד לא קיבלו`}</span>
        <button
          type="button"
          onClick={() => {
            setSkipped(new Set());
          }}
          className="rounded-full border border-border px-3 py-1.5 font-medium"
        >
          בחירת כולם
        </button>
        <button
          type="button"
          onClick={() => {
            setSkipped(new Set(withEmail.map((r) => r.id)));
          }}
          className="rounded-full border border-border px-3 py-1.5 font-medium"
        >
          ניקוי בחירה
        </button>
      </div>

      {status !== null && <MailHistory items={status.history} />}

      <ul className="grid gap-2">
        {rows.map((r) => {
          const hasEmail = r.email !== null && r.email.length > 0;
          const received = sentSet.has(r.id);
          return (
            <li
              key={r.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-card px-4 py-3"
            >
              <label className="flex items-center gap-3 font-medium">
                <input
                  type="checkbox"
                  className="size-5 accent-[var(--neon)]"
                  disabled={!hasEmail || received}
                  checked={hasEmail && !received && !skipped.has(r.id)}
                  onChange={() => {
                    toggleOne(r.id);
                  }}
                />
                {r.name}
              </label>
              <span dir="ltr" className="text-sm text-muted-foreground">
                {r.email ?? r.phone ?? ""}
              </span>
              {hasEmail && (
                <span
                  className={
                    received
                      ? "rounded-full bg-secondary px-3 py-1 text-xs"
                      : "rounded-full bg-neon/20 px-3 py-1 text-xs font-semibold text-primary"
                  }
                >
                  {received ? "נשלח" : "עוד לא נשלח"}
                </span>
              )}
              {showAnswers && (received || coming.has(r.id) || notComing.has(r.id)) && (
                <span
                  className={
                    coming.has(r.id)
                      ? "rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground"
                      : "rounded-full border border-border px-3 py-1 text-xs"
                  }
                >
                  {answerLabel(r.id)}
                </span>
              )}
              <span className="text-xs text-muted-foreground">
                {new Date(r.created_at).toLocaleDateString("he-IL")}
              </span>
              <button
                type="button"
                onClick={() => {
                  if (confirmDelete(`למחוק את ${r.name} מרשימת הנרשמים?`)) {
                    runThen(deleteSubscriber({ data: { id: r.id } }), onChanged);
                  }
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-sm font-medium text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="size-4" />
                מחיקה
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function AdminPage(): ReactElement {
  const [data, setData] = useState<AdminData>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<AdminTab>("home");
  const content = useRef<HTMLDivElement>(null);
  const [cookieBlocked, setCookieBlocked] = useState(false);

  // quiet: fetch again without replacing the screen, so a message like "saved" stays visible.
  function load(afterLogin: boolean, quiet = false): void {
    if (!quiet) {
      setLoading(true);
    }
    void loadAdminData()
      .then((next) => {
        setData(next);
        if (afterLogin && !next.authorized) {
          setCookieBlocked(true);
        }
        return null;
      })
      .finally(() => {
        setLoading(false);
      });
  }

  function refresh(): void {
    load(false);
  }

  function refreshQuietly(): void {
    load(false, true);
  }

  useEffect(() => {
    load(false);
  }, []);

  if (loading) {
    return <p className="mt-24 text-center text-muted-foreground">טוען…</p>;
  }

  if (!data.authorized) {
    return (
      <Login
        onDone={() => {
          load(true);
        }}
        cookieBlocked={cookieBlocked}
      />
    );
  }

  const generalMessages: Array<MessageRow> = [];
  const songRequests: Array<MessageRow> = [];
  for (const m of data.messages) {
    if (m.kind === SONG_KIND) {
      songRequests.push(m);
    } else {
      generalMessages.push(m);
    }
  }
  const unread = generalMessages.filter((m) => !m.handled).length;
  const unreadSongs = songRequests.filter((m) => !m.handled).length;
  const pendingPraise = data.testimonials.filter(
    (t) => !t.approved && !data.seenPraise.includes(t.id),
  ).length;
  const waiting = { messages: unread, songs: unreadSongs, testimonials: pendingPraise };

  function pick(next: AdminTab): void {
    setTab(next);
    // On a phone the menu stays at the top, so start the chosen screen from its beginning.
    if (globalThis.innerWidth < 768) {
      globalThis.requestAnimationFrame(() => {
        content.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }

  return (
    <main id="main-content" tabIndex={-1} className="w-full px-4 py-8 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">אזור ניהול</h1>
          <p className="text-sm text-muted-foreground">{SITE.name}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="/"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-border px-4 text-sm font-medium transition-colors hover:border-neon/60 hover:text-primary"
          >
            <ArrowRight className="size-4" />
            לאתר
          </a>
          <button
            type="button"
            onClick={refresh}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-secondary px-4 text-sm font-medium"
          >
            <RefreshCw className="size-4" />
            רענון
          </button>
          <button
            type="button"
            onClick={() => {
              runThen(adminLogout(), () => {
                setData(EMPTY);
              });
            }}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-border px-4 text-sm font-medium"
          >
            <LogOut className="size-4" />
            יציאה
          </button>
        </div>
      </div>

      {data.error.length > 0 && (
        <p className="mt-6 rounded-2xl border border-destructive/40 bg-destructive/10 p-5 text-sm">
          {data.error}
        </p>
      )}

      <AdminMenu tab={tab} waiting={waiting} onPick={pick} />
      <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-6 md:mt-6 md:grid-cols-[14rem_minmax(0,1fr)]">
        <AdminNav tab={tab} waiting={waiting} onPick={pick} />
        <div ref={content} className="min-w-0 scroll-mt-4">
          {tab === "home" && <AdminDashboard data={data} songKind={SONG_KIND} onPick={pick} />}
          {tab === "messages" && (
            <MessagesPanel
              messages={generalMessages}
              onChanged={refreshQuietly}
              emptyText="אין עדיין הודעות."
            />
          )}
          {tab === "songs" && (
            <MessagesPanel
              messages={songRequests}
              onChanged={refreshQuietly}
              emptyText="אין עדיין בקשות שירים."
            />
          )}
          {SITE_TABS.includes(tab) && <SiteTabs tab={tab} waiting={waiting} onPick={pick} />}
          {tab === "about" && (
            <AboutPanel
              saved={data.aboutVersions}
              onSaved={(aboutVersions, about) => {
                setData((prev) => ({ ...prev, about, aboutVersions }));
              }}
            />
          )}
          {tab === "design" && <DesignPanel data={data} />}
          {tab === "faq" && (
            <FaqPanel
              saved={data.faq}
              onSaved={(faq) => {
                setData((prev) => ({ ...prev, faq }));
              }}
            />
          )}
          {tab === "events" && (
            <EventsPanel events={data.events} series={data.series} onChanged={refreshQuietly} />
          )}
          {tab === "videos" && (
            <VideosPanel videos={data.videos} shorts={data.shorts} onChanged={refreshQuietly} />
          )}
          {tab === "gallery" && <GalleryPanel photos={data.photos} onChanged={refreshQuietly} />}
          {tab === "project" && <ProjectPanel saved={data.project} onSaved={refreshQuietly} />}
          {tab === "pinned" && <PinnedPanel saved={data.pinned} onSaved={refreshQuietly} />}
          {tab === "community" && (
            <CommunityPanel
              saved={data.community}
              stats={data.communityStats}
              subscribers={data.subscribers.length}
              onSaved={refreshQuietly}
            />
          )}
          {tab === "subscribers" && (
            <SubscribersPanel rows={data.subscribers} onChanged={refreshQuietly} />
          )}
          {tab === "testimonials" && (
            <PraisePanel
              rows={data.testimonials}
              seen={data.seenPraise}
              onChanged={refreshQuietly}
            />
          )}
        </div>
      </div>
    </main>
  );
}
