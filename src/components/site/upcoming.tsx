import { CalendarPlus, MapPin, Navigation, Ticket } from "lucide-react";
import type { ReactElement } from "react";

import { WaveRule } from "@/components/site/stage-decor";
import { formatShortDate, formatTime, googleCalendarUrl, wazeUrl } from "@/lib/events";
import type { ShowEvent } from "@/lib/events";

function EventRow({ event }: { event: ShowEvent }): ReactElement {
  return (
    <li className="group relative rounded-3xl bg-card p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6">
      <div className="grid gap-5 sm:grid-cols-[auto_1fr_auto] sm:items-center">
        <div className="flex size-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-hero text-hero-foreground">
          <span dir="ltr" className="font-display text-lg font-bold text-gold">
            {formatShortDate(event)}
          </span>
          <span className="text-[11px] text-hero-foreground/60">{formatTime(event)}</span>
        </div>

        <div className="min-w-0">
          <p className="text-xs font-medium tracking-wide text-primary">{event.kicker}</p>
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
              className="inline-flex h-11 items-center gap-2 rounded-full bg-secondary px-4 text-sm font-medium transition-colors hover:bg-accent"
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
            className="inline-flex h-11 items-center gap-2 rounded-full border border-border px-4 text-sm font-medium transition-colors hover:bg-secondary"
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
      <div className="text-center">
        <h2 className="font-display text-3xl font-bold">האירועים הבאים</h2>
        <p className="mt-2 text-muted-foreground">כל הערבים הקרובים — שמרו את התאריך</p>
        <WaveRule className="mx-auto mt-5 max-w-xs" />
      </div>

      <ul className="mt-7 grid gap-4">
        {events.map((event) => (
          <EventRow key={event.id} event={event} />
        ))}
      </ul>
    </section>
  );
}
