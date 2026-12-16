import { BookOpen, CalendarPlus, Mail } from "lucide-react";
import { useEffect, useState } from "react";
import type { ReactElement, ReactNode } from "react";

import type { AdminTab } from "@/components/site/admin-nav";
import { countSince, daysUntil, topSongs, weeklyCounts } from "@/lib/admin-stats";
import type { WeekCount } from "@/lib/admin-stats";
import { loadMailStatus } from "@/lib/api";
import type { AdminData, MailStatus } from "@/lib/api";
import type { MessageRow } from "@/lib/db.server";
import { shownQuestions } from "@/lib/faq";
import { formatDay, fromRow, timeText, upcoming, venueText } from "@/lib/events";

const CARD = "rounded-3xl border border-border bg-card p-5";
// The things done most often, one press from the first screen.
const QUICK: Array<{ tab: AdminTab; label: string; icon: typeof Mail }> = [
  { tab: "events", label: "הוספה ועריכה של מפגש", icon: CalendarPlus },
  { tab: "project", label: "עריכת ההסבר על הפרויקט", icon: BookOpen },
  { tab: "subscribers", label: "שליחת הודעה לנרשמים", icon: Mail },
];

const LINK = "text-sm font-semibold text-primary hover:underline";

function Tile({
  label,
  value,
  hint,
  attention = false,
  onClick,
}: {
  label: string;
  value: string;
  hint: string;
  attention?: boolean;
  onClick: () => void;
}): ReactElement {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-3xl border bg-card p-3 text-right sm:p-4 transition-colors hover:border-neon/60 ${
        attention ? "border-destructive" : "border-border"
      }`}
    >
      <span className="block text-xs text-muted-foreground sm:text-sm">{label}</span>
      <span className="mt-1 block font-display text-4xl font-bold">{value}</span>
      <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>
    </button>
  );
}

function Card({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}): ReactElement {
  return (
    <section className={CARD}>
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-display text-lg font-bold">{title}</h3>
        {action}
      </div>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function Go({ to, onPick }: { to: AdminTab; onPick: (tab: AdminTab) => void }): ReactElement {
  return (
    <button
      type="button"
      onClick={() => {
        onPick(to);
      }}
      className={LINK}
    >
      לפרטים
    </button>
  );
}

// One series, so the title names it and there is no legend. The tallest and the picked bar carry
// their number; the table underneath has all of them.
function SignupChart({ weeks }: { weeks: Array<WeekCount> }): ReactElement {
  const [picked, setPicked] = useState<number | null>(null);
  const highest = Math.max(1, ...weeks.map((week) => week.count));
  const tallest = weeks.findIndex((week) => week.count === highest);
  const labelled = picked ?? tallest;
  const chosen = picked === null ? undefined : weeks[picked];

  return (
    <div>
      <div dir="rtl" className="flex h-36 items-end gap-0.5 border-b border-border">
        {weeks.map((week, index) => (
          <button
            key={week.label}
            type="button"
            aria-label={`שבוע מ-${week.label}: ${String(week.count)} נרשמים`}
            onPointerEnter={() => {
              setPicked(index);
            }}
            onPointerLeave={() => {
              setPicked(null);
            }}
            onFocus={() => {
              setPicked(index);
            }}
            onClick={() => {
              setPicked(index);
            }}
            className="flex h-full flex-1 flex-col items-center justify-end"
          >
            <span className="mono-nums h-5 text-xs font-semibold">
              {index === labelled ? week.count : ""}
            </span>
            <span
              className={`w-full max-w-6 rounded-t bg-primary ${picked === index ? "" : "opacity-80"}`}
              style={{ height: `${String((week.count / highest) * 100)}px` }}
            />
          </button>
        ))}
      </div>
      <div dir="rtl" className="mt-1 flex gap-0.5">
        {weeks.map((week) => (
          <span
            key={week.label}
            className="mono-nums flex-1 text-center text-xs text-muted-foreground"
          >
            {week.label}
          </span>
        ))}
      </div>
      <p aria-live="polite" className="mt-2 h-5 text-sm text-muted-foreground">
        {chosen === undefined
          ? "נוגעים בעמודה כדי לראות את המספר"
          : `בשבוע שהתחיל ב-${chosen.label} נרשמו ${String(chosen.count)}`}
      </p>
      <details className="mt-2 text-sm">
        <summary className="cursor-pointer text-muted-foreground">הצגה כטבלה</summary>
        <table className="mt-2 w-full text-right">
          <thead>
            <tr>
              <th className="py-1">שבוע שהתחיל ב-</th>
              <th className="py-1">נרשמו</th>
            </tr>
          </thead>
          <tbody>
            {weeks.map((week) => (
              <tr key={week.label} className="border-t border-border">
                <td className="mono-nums py-1">{week.label}</td>
                <td className="mono-nums py-1">{week.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

interface Activity {
  id: string;
  tab: AdminTab;
  kind: string;
  who: string;
  at: string;
}

function recentActivity(data: AdminData, songKind: string): Array<Activity> {
  const all: Array<Activity> = [
    ...data.messages.map((m: MessageRow): Activity => {
      const song = m.kind === songKind;
      return {
        id: m.id,
        tab: song ? "songs" : "messages",
        kind: song ? "בקשת שיר" : "הודעה",
        who: song ? m.body : (m.name ?? "ללא שם"),
        at: m.created_at,
      };
    }),
    ...data.subscribers.map((s): Activity => ({
      id: s.id,
      tab: "subscribers",
      kind: "הרשמה לעדכונים",
      who: s.name,
      at: s.created_at,
    })),
    ...data.testimonials.map((t): Activity => ({
      id: t.id,
      tab: "testimonials",
      kind: "פירגון",
      who: t.name,
      at: t.created_at,
    })),
  ];
  const ordered: Array<Activity> = [];
  for (const item of all) {
    const at = ordered.findIndex((other) => other.at < item.at);
    ordered.splice(at === -1 ? ordered.length : at, 0, item);
  }
  return ordered.slice(0, 8);
}

function countdownText(days: number): string {
  if (days <= 0) {
    return "היום";
  }
  return days === 1 ? "מחר" : `בעוד ${String(days)} ימים`;
}

export function AdminDashboard({
  data,
  songKind,
  onPick,
}: {
  data: AdminData;
  songKind: string;
  onPick: (tab: AdminTab) => void;
}): ReactElement {
  const [mail, setMail] = useState<MailStatus | null>(null);

  useEffect(() => {
    void loadMailStatus().then(
      (next) => {
        setMail(next);
        return null;
      },
      () => null,
    );
  }, [data]);

  const now = Date.now();
  const messages = data.messages.filter((m) => m.kind !== songKind);
  const songs = data.messages.filter((m) => m.kind === songKind);
  const unread = messages.filter((m) => !m.handled).length;
  const unreadSongs = songs.filter((m) => !m.handled).length;
  const pending = data.testimonials.filter(
    (t) => !t.approved && !data.seenPraise.includes(t.id),
  ).length;
  const shownPraise = data.testimonials.filter((t) => t.approved).length;
  const published = data.events.filter((e) => e.published);
  const [next] = upcoming(
    published.map((row) => fromRow(row)),
    new Date(now),
  );
  const popular = topSongs(
    songs.map((m) => m.body),
    5,
  );
  const activity = recentActivity(data, songKind);
  const campaign = mail?.campaign ?? null;
  const lastArchived = mail?.history[0];
  const weeks = weeklyCounts(data.subscribers, 8, now);

  const content: Array<{ tab: AdminTab; label: string; value: number; hint: string }> = [
    {
      tab: "events",
      label: "אירועים",
      value: data.events.length,
      hint: `${String(data.events.length - published.length)} מוסתרים`,
    },
    {
      tab: "videos",
      label: "סרטונים",
      value: data.videos.length,
      hint: `${String(data.videos.filter((v) => data.shorts.includes(v.youtube_id)).length)} שורטים`,
    },
    {
      tab: "testimonials",
      label: "פירגונים באתר",
      value: shownPraise,
      hint: `${String(pending)} ממתינים`,
    },
    {
      tab: "faq",
      label: "שאלות נפוצות",
      value: shownQuestions(data.faq).length,
      hint: "מוצגות באתר",
    },
  ];

  return (
    <div className="grid gap-5">
      <div>
        <h2 className="font-display text-xl font-bold">מה תרצו לעשות?</h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-3 sm:gap-3">
          {QUICK.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.tab}
                type="button"
                onClick={() => {
                  onPick(action.tab);
                }}
                className="flex min-h-12 items-center gap-2.5 rounded-2xl border border-border bg-card px-4 text-right font-semibold transition-colors hover:border-neon/60"
              >
                <Icon className="size-5 shrink-0 text-primary" />
                {action.label}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h2 className="font-display text-xl font-bold">מחכה לטיפול</h2>
        <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-3">
          <Tile
            label="הודעות"
            value={String(unread)}
            hint={`${String(countSince(messages, 7, now))} הגיעו בשבוע האחרון`}
            attention={unread > 0}
            onClick={() => {
              onPick("messages");
            }}
          />
          <Tile
            label="בקשות שירים"
            value={String(unreadSongs)}
            hint={`${String(countSince(songs, 7, now))} הגיעו בשבוע האחרון`}
            attention={unreadSongs > 0}
            onClick={() => {
              onPick("songs");
            }}
          />
          <Tile
            label="פירגונים לאישור"
            value={String(pending)}
            hint={`${String(data.testimonials.length)} בסך הכל`}
            attention={pending > 0}
            onClick={() => {
              onPick("testimonials");
            }}
          />
        </div>
      </div>

      <Card title="האירוע הקרוב" action={<Go to="events" onPick={onPick} />}>
        {next === undefined ? (
          <p className="text-muted-foreground">אין אירוע קרוב שמוצג באתר.</p>
        ) : (
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="text-lg font-bold">{next.title}</p>
              <p className="text-sm text-muted-foreground">{`${formatDay(next)} · ${timeText(next)}`}</p>
              <p className="text-sm text-muted-foreground">{venueText(next)}</p>
            </div>
            <p className="font-display text-3xl font-bold text-primary">
              {countdownText(daysUntil(next.starts, now))}
            </p>
          </div>
        )}
      </Card>

      <div className="grid gap-5 xl:grid-cols-2">
        <Card title="נרשמים לעדכונים" action={<Go to="subscribers" onPick={onPick} />}>
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <p className="font-display text-5xl font-bold">{data.subscribers.length}</p>
            <p className="text-sm text-muted-foreground">
              {`${String(countSince(data.subscribers, 7, now))} בשבוע האחרון · ${String(countSince(data.subscribers, 30, now))} ב-30 הימים האחרונים`}
            </p>
          </div>
          {weeks.some((week) => week.count > 0) && (
            <>
              <p className="mt-4 mb-1 text-sm font-semibold">הרשמות חדשות ב-8 השבועות האחרונים</p>
              <SignupChart weeks={weeks} />
            </>
          )}
        </Card>

        <Card title="מיילים ואישורי הגעה" action={<Go to="subscribers" onPick={onPick} />}>
          {mail === null ? (
            <p className="text-muted-foreground">טוען…</p>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">
                {campaign !== null && `ההודעה האחרונה: ${campaign.subject}`}
                {campaign === null &&
                  (lastArchived === undefined
                    ? "עדיין לא נשלחה הודעה לנרשמים."
                    : `אין הודעה פעילה. האחרונה בהיסטוריה: ${lastArchived.subject}`)}
              </p>
              <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: "מכסה להיום", value: mail.quota === null ? "—" : String(mail.quota) },
                  { label: "קיבלו", value: String(campaign?.sent.length ?? 0) },
                  { label: "אישרו הגעה", value: String(mail.coming.length) },
                  { label: "לא יגיעו", value: String(mail.notComing.length) },
                ].map((figure) => (
                  <div key={figure.label} className="rounded-2xl bg-secondary p-3">
                    <dt className="text-xs text-muted-foreground">{figure.label}</dt>
                    <dd className="font-display text-2xl font-bold">{figure.value}</dd>
                  </div>
                ))}
              </dl>
              {mail.quotaError.length > 0 && (
                <p className="mt-3 text-sm text-destructive">{mail.quotaError}</p>
              )}
            </>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {content.map((item) => (
          <Tile
            key={item.label}
            label={item.label}
            value={String(item.value)}
            hint={item.hint}
            onClick={() => {
              onPick(item.tab);
            }}
          />
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="השירים המבוקשים" action={<Go to="songs" onPick={onPick} />}>
          {popular.length === 0 ? (
            <p className="text-muted-foreground">אין עדיין בקשות.</p>
          ) : (
            <ol className="grid gap-2">
              {popular.map((entry) => (
                <li key={entry.song} className="flex justify-between gap-3">
                  <span className="min-w-0 truncate">{entry.song}</span>
                  <span className="mono-nums shrink-0 text-muted-foreground">
                    {`${String(entry.count)} ×`}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </Card>

        <Card title="פעילות אחרונה">
          {activity.length === 0 ? (
            <p className="text-muted-foreground">אין עדיין פעילות.</p>
          ) : (
            <ul className="grid gap-1">
              {activity.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onPick(item.tab);
                    }}
                    className="flex w-full justify-between gap-3 rounded-lg py-1 text-right hover:text-primary"
                  >
                    <span className="min-w-0 truncate">{`${item.kind}: ${item.who}`}</span>
                    <span className="mono-nums shrink-0 text-xs text-muted-foreground">
                      {new Date(item.at).toLocaleDateString("he-IL")}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
