import { CalendarCheck, MapPin } from "lucide-react";
import { useState } from "react";
import type { ReactElement } from "react";

import { useTexts } from "@/components/site/design-context";
import { Reveal, SectionHead } from "@/components/site/stage-decor";
import { eventPath, isEventId } from "@/lib/event-page";
import { formatDay } from "@/lib/events";
import type { ShowEvent } from "@/lib/events";

const FIRST = 6;

export function PastEvents({ events }: { events: Array<ShowEvent> }): ReactElement | null {
  const t = useTexts();
  const [all, setAll] = useState(false);
  if (events.length === 0) {
    return null;
  }
  const shown = all ? events : events.slice(0, FIRST);
  return (
    <section id="past" className="scroll-mt-24">
      <Reveal>
        <SectionHead
          index={t["past.label"]}
          title={t["past.title"]}
          subtitle={t["past.subtitle"]}
        />
      </Reveal>

      <ul className="mt-8 grid gap-3 sm:grid-cols-2">
        {shown.map((event) => {
          const place = [event.venue, event.city].filter((part) => part.length > 0).join(", ");
          return (
            <li key={event.id} className="rounded-2xl border border-border bg-card p-4 sm:p-5">
              <p className="inline-flex items-center gap-1.5 text-sm text-primary">
                <CalendarCheck className="size-4 shrink-0" />
                {formatDay(event)}
              </p>
              {event.kicker.length > 0 && (
                <p className="mt-2 text-xs text-muted-foreground">{event.kicker}</p>
              )}
              <h3 className="mt-0.5 font-display text-lg font-bold">
                {isEventId(event.id) ? (
                  <a href={eventPath(event.id)} className="hover:text-primary hover:underline">
                    {event.title}
                  </a>
                ) : (
                  event.title
                )}
              </h3>
              {place.length > 0 && (
                <p className="mt-1.5 inline-flex items-start gap-1.5 text-sm text-muted-foreground">
                  <MapPin className="mt-0.5 size-4 shrink-0" />
                  {place}
                </p>
              )}
            </li>
          );
        })}
      </ul>

      {!all && events.length > FIRST && (
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => {
              setAll(true);
            }}
            className="inline-flex h-11 items-center rounded-full border border-border bg-card px-6 text-sm font-semibold"
          >
            {t["past.more"]}
          </button>
        </div>
      )}
    </section>
  );
}
