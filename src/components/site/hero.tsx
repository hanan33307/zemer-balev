import { Bell, CalendarDays, CalendarPlus, Clock, MapPin, Navigation, Ticket } from "lucide-react";
import type { ReactElement, ReactNode } from "react";

import { Countdown } from "@/components/site/countdown";
import { EqualizerBars, GridBackdrop, ScanSweep, WaveLine } from "@/components/site/stage-decor";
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
      <span className="mt-0.5 shrink-0 text-neon">{icon}</span>
      <span className="min-w-0 text-hero-foreground/85">{children}</span>
    </div>
  );
}

export function Hero({ event }: { event: ShowEvent }): ReactElement {
  return (
    <section
      id="top"
      className="console relative overflow-hidden rounded-[2rem] text-hero-foreground"
    >
      <GridBackdrop />
      <ScanSweep />

      <div className="relative z-10 px-6 pt-12 pb-28 sm:px-12 sm:pt-16 sm:pb-32">
        <div className="animate-rise-in">
          <p className="mono-nums inline-flex items-center gap-2 rounded-full border border-neon/30 bg-neon/10 px-3.5 py-1.5 text-[11px] tracking-[0.2em] text-neon">
            <span className="animate-glow-pulse size-1.5 rounded-full bg-neon" />
            LIVE MUSIC
          </p>

          <h1 className="text-balance mt-5 font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
            {SITE.name}
          </h1>
          <p className="neon-text mt-3 font-display text-xl font-semibold sm:text-2xl">
            {SITE.tagline}
          </p>

          <WaveLine className="mt-6 h-8 max-w-sm opacity-70" />

          <div className="mt-6 flex flex-wrap gap-2">
            {EVENT_KINDS.slice(0, 4).map((kind) => (
              <a
                key={kind}
                href="#contact"
                className="rounded-full border border-hero-foreground/15 px-3.5 py-1.5 text-sm text-hero-foreground/75 transition-all hover:border-neon/70 hover:text-neon"
              >
                {kind}
              </a>
            ))}
          </div>
        </div>

        <div
          className="signal-ring animate-rise-in glass-dark mt-10 rounded-3xl p-5 sm:p-7"
          style={{ animationDelay: "0.1s" }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="mono-nums text-[11px] tracking-[0.18em] text-neon">
              {event.kicker.length > 0 ? event.kicker : "האירוע הקרוב"}
            </p>
            <span className="mono-nums flex items-center gap-1.5 text-[11px] text-hero-foreground/50">
              <span className="animate-glow-pulse size-1.5 rounded-full bg-neon" />
              ON AIR
            </span>
          </div>

          <h2 className="text-balance mt-3 font-display text-2xl font-bold leading-tight sm:text-4xl">
            {event.title}
          </h2>

          {event.description.length > 0 && (
            <p className="mt-3 leading-relaxed text-hero-foreground/75 sm:text-lg">
              {event.description}
            </p>
          )}

          <div className="mt-6 grid gap-3.5 border-t border-hero-foreground/10 pt-6 text-base sm:grid-cols-2">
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
                  className="rounded-full border border-hero-foreground/15 px-3 py-1 text-sm text-hero-foreground/70"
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
                  className="neon-glow inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-neon px-8 text-lg font-bold text-ink transition-transform hover:scale-[1.03]"
                >
                  <Navigation className="size-5" />
                  ניווט בוויז
                </a>
              ) : (
                <a
                  href="#subscribe"
                  className="neon-glow inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-neon px-7 text-base font-bold text-ink transition-transform hover:scale-[1.03] sm:text-lg"
                >
                  <Bell className="size-5" />
                  עדכנו אותי כשיפורסמו פרטים
                </a>
              )}
              <a
                href={googleCalendarUrl(event)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl border border-hero-foreground/20 px-6 text-base font-medium text-hero-foreground transition-colors hover:border-neon/60 hover:text-neon"
              >
                <CalendarPlus className="size-5" />
                הוספה ליומן
              </a>
            </div>
          </div>

          {event.note.length > 0 && (
            <p className="mono-nums mt-5 text-sm text-hero-foreground/45">{event.note}</p>
          )}
        </div>

        <p className="mt-8 max-w-xl leading-relaxed text-hero-foreground/65">{SITE.blurb}</p>
      </div>

      <EqualizerBars className="absolute inset-x-0 bottom-0 h-24" />
    </section>
  );
}
