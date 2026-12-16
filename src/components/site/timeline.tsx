import { CalendarCheck, CircleCheck, MapPin } from "lucide-react";
import { useState } from "react";
import type { ReactElement } from "react";

import { useTexts } from "@/components/site/design-context";
import { Reveal, SectionHead } from "@/components/site/stage-decor";
import { ProjectChip } from "@/components/site/project-chip";
import { EventRow } from "@/components/site/upcoming";
import { eventPath, isEventId } from "@/lib/event-page";
import { formatDay } from "@/lib/events";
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

// What was and what will be, as one sequence by date: the events that already took place, then
// the next one (marked), then the ones after it.
export function Timeline({
  past,
  upcoming,
}: {
  past: Array<ShowEvent>;
  upcoming: Array<ShowEvent>;
}): ReactElement | null {
  const t = useTexts();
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

      <ol className="relative mt-8 grid gap-4 border-s-2 border-border">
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
            {index === 0 ? (
              <div className="rounded-3xl ring-2 ring-neon">
                <p className="mx-4 mt-3 inline-block rounded-full bg-neon px-3 py-0.5 text-xs font-bold text-ink">
                  {t["events.next"]}
                </p>
                <ul className="grid">
                  <EventRow event={event} />
                </ul>
              </div>
            ) : (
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
