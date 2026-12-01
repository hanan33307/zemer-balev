import { Bell, CalendarDays, CalendarPlus, Clock, MapPin, Navigation, Ticket } from "lucide-react";
import type { ReactElement, ReactNode } from "react";

import { Countdown } from "@/components/site/countdown";
import { EqualizerBars, FloatingNotes } from "@/components/site/stage-decor";
import { eventDate, formatDay, formatTime, googleCalendarUrl, wazeUrl } from "@/lib/events";
import type { ShowEvent } from "@/lib/events";
import { EVENT_KINDS, SITE } from "@/lib/site";

function timeText(event: ShowEvent): string {
  if (event.timeLabel.length > 0) {
    return event.timeLabel;
  }
  if (event.doors.length > 0) {
    return `פתיחת דלתות ${event.doors} · מתחילים ב־${formatTime(event)}`;
  }
  return `מתחילים ב־${formatTime(event)}`;
}

function venueText(event: ShowEvent): string {
  return [event.venue, event.address].filter((part) => part.length > 0).join(", ");
}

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
          <h1 className="text-balance font-display text-4xl font-bold leading-[1.1] sm:text-6xl">
            {SITE.name}
          </h1>
          <p className="mt-3 font-display text-xl text-gold sm:text-2xl">{SITE.tagline}</p>

          <div className="mt-6 flex flex-wrap gap-2">
            {EVENT_KINDS.slice(0, 4).map((kind) => (
              <a
                key={kind}
                href="#contact"
                className="rounded-full border border-hero-foreground/20 px-3.5 py-1.5 text-sm text-hero-foreground/80 transition-colors hover:border-gold/70 hover:text-gold"
              >
                {kind}
              </a>
            ))}
          </div>
        </div>

        <div
          className="animate-rise-in mt-9 rounded-3xl border border-gold/25 bg-white/5 p-5 sm:p-7"
          style={{ animationDelay: "0.08s" }}
        >
          <p className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-4 py-1.5 text-xs font-medium tracking-wide text-gold">
            <span className="animate-glow-pulse size-1.5 rounded-full bg-gold" />
            {event.kicker.length > 0 ? `${event.kicker} · האירוע הקרוב` : "האירוע הקרוב"}
          </p>

          <h2 className="text-balance mt-4 font-display text-2xl font-bold leading-tight sm:text-3xl">
            {event.title}
          </h2>

          {event.description.length > 0 && (
            <p className="mt-3 text-lg leading-relaxed text-hero-foreground/80">
              {event.description}
            </p>
          )}

          <div className="mt-6 grid gap-3.5 text-base sm:grid-cols-2">
            <Detail icon={<CalendarDays className="size-5" />}>{formatDay(event)}</Detail>
            <Detail icon={<Clock className="size-5" />}>{timeText(event)}</Detail>
            {venueText(event).length > 0 && (
              <Detail icon={<MapPin className="size-5" />}>{venueText(event)}</Detail>
            )}
            {event.price.length > 0 && (
              <Detail icon={<Ticket className="size-5" />}>{`כניסה ${event.price}`}</Detail>
            )}
          </div>

          {event.lineup.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center gap-2">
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

          <div className="mt-7 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <Countdown target={eventDate(event)} />

            <div className="flex flex-col gap-3 sm:flex-row">
              {event.address.length > 0 ? (
                <a
                  href={wazeUrl(event.address)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-gold px-8 text-lg font-bold text-ink shadow-lg shadow-gold/20 transition-transform hover:scale-[1.03]"
                >
                  <Navigation className="size-5" />
                  ניווט בוויז
                </a>
              ) : (
                <a
                  href="#subscribe"
                  className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-gold px-8 text-lg font-bold text-ink shadow-lg shadow-gold/20 transition-transform hover:scale-[1.03]"
                >
                  <Bell className="size-5" />
                  עדכנו אותי כשיפורסמו פרטים
                </a>
              )}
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
            <p className="mt-5 text-sm text-hero-foreground/55">{event.note}</p>
          )}
        </div>

        <p className="mt-8 max-w-xl text-base text-hero-foreground/70 sm:text-lg">{SITE.blurb}</p>
      </div>

      <EqualizerBars className="absolute inset-x-0 bottom-0 h-24 opacity-70" />
    </section>
  );
}
