import { ArrowUp, CalendarCheck, CalendarDays, CircleCheck, Clock, MapPin } from "lucide-react";
import { useState } from "react";
import type { ReactElement } from "react";

import { useDesign, useTexts } from "@/components/site/design-context";
import { Reveal, SectionHead } from "@/components/site/stage-decor";
import { ProjectChip } from "@/components/site/project-chip";
import { TimelineString } from "@/components/site/stage-lights";
import { EventRow } from "@/components/site/upcoming";
import { eventPath, isEventId } from "@/lib/event-page";
import { formatDay, timeText } from "@/lib/events";
import type { ShowEvent } from "@/lib/events";
import { accentVars } from "@/lib/series";

// Past events that stay visible; the earlier ones open with a button.
const RECENT = 2;

function PastRow({ event }: { event: ShowEvent }): ReactElement {
  const place = [event.venue, event.city].filter((part) => part.length > 0).join(", ");
  return (
    <li className="relative ps-9" style={accentVars(event.accent)}>
      <span
        aria-hidden="true"
        className="absolute start-0 top-3 flex size-6 -translate-x-1/2 items-center justify-center rounded-full bg-muted text-muted-foreground rtl:translate-x-1/2"
      >
        <CircleCheck className="size-4" />
      </span>
      <div className="rounded-2xl border border-border bg-card/60 p-3 sm:p-4">
        <ProjectChip event={event} />
        <p className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
          <CalendarCheck className="size-4 shrink-0" />
          {formatDay(event)}
        </p>
        <h3 className="mt-0.5 font-display text-base font-bold sm:text-lg">
          {isEventId(event.id) ? (
            <a href={eventPath(event.id)} className="hover:text-primary hover:underline">
              {event.title}
            </a>
          ) : (
            event.title
          )}
        </h3>
        {place.length > 0 && (
          <p className="mt-1 inline-flex items-start gap-1.5 text-sm text-muted-foreground">
            <MapPin className="mt-0.5 size-4 shrink-0" />
            {place}
          </p>
        )}
      </div>
    </li>
  );
}

// The next event in short: its full details and buttons are already in the large box of the page.
function NextRow({ event }: { event: ShowEvent }): ReactElement {
  const t = useTexts();
  const place = [event.venue, event.city].filter((part) => part.length > 0).join(", ");
  return (
    <div className="rounded-3xl border border-border bg-card p-4 ring-2 ring-neon sm:p-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-block rounded-full bg-neon px-3 py-0.5 text-xs font-bold text-ink">
          {t["events.next"]}
        </span>
        <ProjectChip event={event} />
      </div>
      <h3 className="mt-2 font-display text-xl font-bold">{event.title}</h3>
      <div className="mt-2 grid gap-1.5 sm:flex sm:flex-wrap sm:gap-x-5">
        <p className="flex items-start gap-1.5">
          <CalendarDays className="mt-1 size-4 shrink-0 text-neon" />
          <span className="min-w-0">{formatDay(event)}</span>
        </p>
        <p className="flex items-start gap-1.5">
          <Clock className="mt-1 size-4 shrink-0 text-neon" />
          <span className="min-w-0">{timeText(event)}</span>
        </p>
        {place.length > 0 && (
          <p className="flex items-start gap-1.5">
            <MapPin className="mt-1 size-4 shrink-0 text-neon" />
            <span className="min-w-0">{place}</span>
          </p>
        )}
      </div>
      <a
        href="#top"
        className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold transition-colors hover:border-neon/60 hover:text-primary"
      >
        <ArrowUp className="size-4" />
        {t["events.details"]}
      </a>
    </div>
  );
}

// What was and what will be, as one sequence by date: the events that already took place, then
// the next one (marked), then the ones after it.
export function Timeline({
  past,
  upcoming,
  shortNext = false,
}: {
  past: Array<ShowEvent>;
  upcoming: Array<ShowEvent>;
  // On when the next event is also shown in full elsewhere on the page.
  shortNext?: boolean;
}): ReactElement | null {
  const t = useTexts();
  const strings = useDesign().show.strings;
  const [all, setAll] = useState(false);
  if (past.length === 0 && upcoming.length === 0) {
    return null;
  }
  // Newest first comes in; the sequence reads from the oldest to the newest.
  const ordered: Array<ShowEvent> = [];
  for (const event of past) {
    ordered.unshift(event);
  }
  const hidden = all ? 0 : Math.max(0, ordered.length - RECENT);
  const visible = ordered.slice(hidden);
  return (
    <section id="events" className="scroll-mt-24">
      <Reveal>
        <SectionHead
          index={t["events.label"]}
          title={t["events.title"]}
          subtitle={t["events.subtitle"]}
        />
      </Reveal>

      {hidden > 0 && (
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => {
              setAll(true);
            }}
            className="inline-flex h-11 items-center rounded-full border border-border bg-card px-6 text-sm font-semibold"
          >
            {`${t["events.earlier"]} (${String(hidden)})`}
          </button>
        </div>
      )}

      <ol
        className={`relative mt-8 grid gap-4 border-s-2 ${strings ? "border-transparent" : "border-border"}`}
      >
        {strings && (
          <li aria-hidden="true" className="absolute top-0 bottom-0 right-0 w-0 translate-x-px">
            <TimelineString />
          </li>
        )}
        {visible.map((event) => (
          <PastRow key={event.id} event={event} />
        ))}
        {upcoming.map((event, index) => (
          <li key={event.id} className="relative ps-9" style={accentVars(event.accent)}>
            <span
              aria-hidden="true"
              className={`absolute start-0 top-6 -translate-x-1/2 rounded-full rtl:translate-x-1/2 ${
                index === 0
                  ? "neon-glow size-6 bg-neon"
                  : "size-4 border-2 border-neon bg-background"
              }`}
            />
            {index === 0 && shortNext && <NextRow event={event} />}
            {index === 0 && !shortNext && (
              <div className="rounded-3xl ring-2 ring-neon">
                <p className="mx-4 mt-3 inline-block rounded-full bg-neon px-3 py-0.5 text-xs font-bold text-ink">
                  {t["events.next"]}
                </p>
                <ul className="grid">
                  <EventRow event={event} />
                </ul>
              </div>
            )}
            {index > 0 && (
              <ul className="grid">
                <EventRow event={event} />
              </ul>
            )}
          </li>
        ))}
        {upcoming.length === 0 && (
          <li className="relative ps-9">
            <span
              aria-hidden="true"
              className="absolute start-0 top-4 size-4 -translate-x-1/2 rounded-full border-2 border-dashed border-neon bg-background rtl:translate-x-1/2"
            />
            <p className="rounded-2xl border border-dashed border-border p-4 text-muted-foreground">
              {t["events.soon"]}
            </p>
          </li>
        )}
      </ol>
    </section>
  );
}
