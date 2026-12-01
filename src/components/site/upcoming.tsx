import { CalendarPlus, MapPin, Navigation, Ticket } from "lucide-react";
import type { ReactElement } from "react";

import { Reveal, SectionHead } from "@/components/site/stage-decor";
import { formatShortDate, formatTime, googleCalendarUrl, wazeUrl } from "@/lib/events";
import type { ShowEvent } from "@/lib/events";

function EventRow({ event }: { event: ShowEvent }): ReactElement {
  return (
    <li className="group relative overflow-hidden rounded-3xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-neon/60 sm:p-6">
      <div className="grid gap-5 sm:grid-cols-[auto_1fr_auto] sm:items-center">
        <div className="flex size-16 shrink-0 flex-col items-center justify-center rounded-2xl border border-neon/25 bg-ink">
          <span dir="ltr" className="mono-nums text-lg font-semibold text-neon">
            {formatShortDate(event)}
          </span>
          <span className="mono-nums text-[10px] text-hero-foreground/45">
            {formatTime(event)}
          </span>
        </div>

        <div className="min-w-0">
          {event.kicker.length > 0 && (
            <p className="mono-nums text-[11px] tracking-wider text-primary">{event.kicker}</p>
          )}
          <h3 className="mt-0.5 font-display text-xl font-bold">{event.title}</h3>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            {event.venue.length > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4" />
                {[event.venue, event.city].filter((p) => p.length > 0).join(", ")}
              </span>
            )}
            {event.price.length > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <Ticket className="size-4" />
                {event.price}
              </span>
            )}
          </p>
        </div>

        <div className="flex shrink-0 gap-2">
          {event.address.length > 0 && (
            <a
              href={wazeUrl(event.address)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`ניווט בוויז אל ${event.venue}`}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-secondary px-4 text-sm font-medium transition-colors hover:bg-neon hover:text-ink"
            >
              <Navigation className="size-4" />
              וויז
            </a>
          )}
          <a
            href={googleCalendarUrl(event)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`הוספת ${event.title} ליומן`}
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-border px-4 text-sm font-medium transition-colors hover:border-neon/60 hover:text-primary"
          >
            <CalendarPlus className="size-4" />
            ליומן
          </a>
        </div>
      </div>
    </li>
  );
}

export function Upcoming({ events }: { events: Array<ShowEvent> }): ReactElement | null {
  if (events.length === 0) {
    return null;
  }
  return (
    <section id="events" className="scroll-mt-24">
      <Reveal>
        <SectionHead
          index="02 / SCHEDULE"
          title="האירועים הבאים"
          subtitle="כל הערבים הקרובים — שמרו את התאריך"
        />
      </Reveal>

      <ul className="mt-8 grid gap-4">
        {events.map((event, i) => (
          <Reveal key={event.id} delay={i * 80}>
            <EventRow event={event} />
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
