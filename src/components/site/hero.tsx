import { CalendarDays, CalendarPlus, Clock, MapPin, Navigation, Ticket } from "lucide-react";
import type { ReactElement, ReactNode } from "react";

import { Countdown } from "@/components/site/countdown";
import { EqualizerBars, FloatingNotes } from "@/components/site/stage-decor";
import { eventDate, formatDay, formatTime, googleCalendarUrl, wazeUrl } from "@/lib/events";
import type { ShowEvent } from "@/lib/events";
import { SITE } from "@/lib/site";

function Detail({ icon, children }: { icon: ReactNode; children: string }): ReactElement {
  return (
    <div className="flex items-start gap-2.5">
      <span className="mt-0.5 shrink-0 text-gold">{icon}</span>
      <span className="min-w-0 text-hero-foreground/90">{children}</span>
    </div>
  );
}

export function Hero({ event }: { event: ShowEvent }): ReactElement {
  return (
    <section
      id="top"
      className="stage-surface grain relative overflow-hidden rounded-[2rem] text-hero-foreground shadow-2xl"
    >
      <FloatingNotes />

      <div className="relative z-10 px-6 pt-10 pb-28 sm:px-12 sm:pt-16 sm:pb-32">
        <div className="animate-rise-in">
          <p className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-4 py-1.5 text-xs font-medium tracking-wide text-gold">
            <span className="animate-glow-pulse size-1.5 rounded-full bg-gold" />
            {event.kicker} · האירוע הקרוב
          </p>

          <h1 className="text-balance mt-5 font-display text-4xl font-bold leading-[1.15] sm:text-6xl">
            {event.title}
          </h1>

          <p className="mt-4 max-w-xl text-base text-hero-foreground/70 sm:text-lg">
            {SITE.blurb}
          </p>
        </div>

        <div
          className="animate-rise-in mt-8 grid gap-3.5 text-base sm:grid-cols-2 sm:text-lg"
          style={{ animationDelay: "0.12s" }}
        >
          <Detail icon={<CalendarDays className="size-5" />}>{formatDay(event)}</Detail>
          <Detail
            icon={<Clock className="size-5" />}
          >{`פתיחת דלתות ${event.doors} · מתחילים ב־${formatTime(event)}`}</Detail>
          <Detail
            icon={<MapPin className="size-5" />}
          >{`${event.venue}, ${event.address}`}</Detail>
          <Detail icon={<Ticket className="size-5" />}>{`כניסה ${event.price}`}</Detail>
        </div>

        {event.lineup.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center gap-2">
            {event.lineup.map((name) => (
              <span
                key={name}
                className="rounded-full border border-hero-foreground/15 px-3 py-1 text-sm text-hero-foreground/75"
              >
                {name}
              </span>
            ))}
          </div>
        )}

        <div
          className="animate-rise-in mt-9 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between"
          style={{ animationDelay: "0.24s" }}
        >
          <Countdown target={eventDate(event)} />

          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href={wazeUrl(event.address)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-gold px-8 text-lg font-bold text-ink shadow-lg shadow-gold/20 transition-transform hover:scale-[1.03]"
            >
              <Navigation className="size-5" />
              ניווט בוויז
            </a>
            <a
              href={googleCalendarUrl(event)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-14 items-center justify-center gap-2 rounded-full border border-hero-foreground/25 px-6 text-base font-medium text-hero-foreground transition-colors hover:bg-white/10"
            >
              <CalendarPlus className="size-5" />
              הוספה ליומן
            </a>
          </div>
        </div>

        {event.note.length > 0 && (
          <p className="mt-6 text-sm text-hero-foreground/55">{event.note}</p>
        )}
      </div>

      <EqualizerBars className="absolute inset-x-0 bottom-0 h-24 opacity-70" />
    </section>
  );
}
