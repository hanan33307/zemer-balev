import { MapPin, Ticket } from "lucide-react";
import type { ReactElement } from "react";

import { useTexts } from "@/components/site/design-context";
import { followPointer } from "@/components/site/effects";
import { EventActions } from "@/components/site/event-actions";
import { EventNotice } from "@/components/site/event-notice";
import { ProjectChip } from "@/components/site/project-chip";
import { eventPath, isEventId } from "@/lib/event-page";
import { Reveal, SectionHead } from "@/components/site/stage-decor";
import { formatShortDate, formatTime } from "@/lib/events";
import type { ShowEvent } from "@/lib/events";
import { accentVars } from "@/lib/series";

export function EventRow({ event }: { event: ShowEvent }): ReactElement {
  const t = useTexts();
  return (
    <li
      style={accentVars(event.accent)}
      onPointerMove={followPointer}
      className="spotlight group relative overflow-hidden rounded-3xl border border-border bg-card p-4 transition-all duration-300 hover:-translate-y-1 hover:border-neon/60 sm:p-6"
    >
      <div className="grid gap-4 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-center">
        <div className="flex size-16 shrink-0 flex-col items-center justify-center rounded-2xl border border-neon/25 bg-ink">
          <span dir="ltr" className="mono-nums text-lg font-semibold text-neon">
            {formatShortDate(event)}
          </span>
          <span className="mono-nums text-[10px] text-hero-foreground/45">{formatTime(event)}</span>
        </div>

        <div className="min-w-0">
          <ProjectChip event={event} />
          {event.kicker.length > 0 && (
            <p className="mono-nums text-[11px] tracking-wider text-primary">{event.kicker}</p>
          )}
          <h3 className="mt-0.5 font-display text-xl font-bold">{event.title}</h3>
          <EventNotice text={event.notice} />
          {isEventId(event.id) && (
            <a
              href={eventPath(event.id)}
              className="mt-1 inline-block text-sm text-primary underline"
            >
              {t["event.page"]}
            </a>
          )}
          <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            {event.venue.length > 0 && (
              <span className="inline-flex min-w-0 items-start gap-1.5">
                <MapPin className="mt-0.5 size-4 shrink-0" />
                {[event.venue, event.city].filter((p) => p.length > 0).join(", ")}
              </span>
            )}
            {event.price.length > 0 && (
              <span className="inline-flex min-w-0 items-start gap-1.5">
                <Ticket className="mt-0.5 size-4 shrink-0" />
                {event.price}
              </span>
            )}
          </p>
        </div>

        <EventActions event={event} size="small" />
      </div>
    </li>
  );
}

export function Upcoming({ events }: { events: Array<ShowEvent> }): ReactElement | null {
  const t = useTexts();
  if (events.length === 0) {
    return null;
  }
  return (
    <section id="events" className="scroll-mt-24">
      <Reveal>
        <SectionHead
          index={t["events.label"]}
          title={t["events.title"]}
          subtitle={t["events.subtitle"]}
        />
      </Reveal>

      <ul className="mt-8 grid gap-4">
        {events.map((event, i) => (
          <Reveal key={event.id} delay={i * 140}>
            <EventRow event={event} />
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
