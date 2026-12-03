import { CalendarDays, Clock, MapPin, Ticket } from "lucide-react";
import type { ReactElement, ReactNode } from "react";

import { Countdown } from "@/components/site/countdown";
import { useDesign } from "@/components/site/design-context";
import { FloatingNotes } from "@/components/site/effects";
import { EventActions } from "@/components/site/event-actions";
import {
  Container,
  EqualizerBars,
  GridBackdrop,
  ScanSweep,
  WaveLine,
} from "@/components/site/stage-decor";
import { eventDate, formatDay, timeText, venueText } from "@/lib/events";
import type { ShowEvent } from "@/lib/events";

function Detail({ icon, children }: { icon: ReactNode; children: string }): ReactElement {
  return (
    <div className="flex items-start gap-2.5">
      <span className="mt-0.5 shrink-0 text-neon">{icon}</span>
      <span className="min-w-0 text-hero-foreground/85">{children}</span>
    </div>
  );
}

export function Hero({ event }: { event: ShowEvent }): ReactElement {
  const design = useDesign();
  const t = design.texts;
  return (
    <section id="top" className="console stage relative overflow-hidden text-hero-foreground">
      <GridBackdrop />
      <ScanSweep />
      {design.show.heroNotes && <FloatingNotes />}

      <Container className="relative z-10 pt-12 pb-28 sm:pt-20 sm:pb-32">
        <div className="animate-rise-in">
          {t["hero.badge"] !== "" && (
            <p className="mono-nums inline-flex items-center gap-2 rounded-full border border-neon/30 bg-neon/10 px-3.5 py-1.5 text-[11px] tracking-[0.2em] text-neon">
              <span className="animate-glow-pulse size-1.5 rounded-full bg-neon" />
              {t["hero.badge"]}
            </p>
          )}

          <h1 className="text-balance mt-5 font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
            {t["brand.name"].split(" ").map((word, i) => (
              <span key={`${String(i)}-${word}`}>
                {i > 0 && " "}
                <span className="word-in" style={{ animationDelay: `${String(0.15 + i * 0.22)}s` }}>
                  {word}
                </span>
              </span>
            ))}
          </h1>
          <p className="neon-text mt-3 font-display text-xl font-semibold sm:text-2xl">
            {t["brand.tagline"]}
          </p>

          <WaveLine className="mt-6 h-8 max-w-sm opacity-70" />
        </div>

        <div
          className="signal-ring animate-rise-in glass-dark mt-10 rounded-3xl p-5 sm:p-7"
          style={{ animationDelay: "0.1s" }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-display text-base font-semibold text-neon sm:text-xl">
              {event.kicker.length > 0 ? event.kicker : t["hero.fallbackKicker"]}
            </p>
            {t["hero.onAir"] !== "" && (
              <span className="mono-nums flex items-center gap-1.5 text-[11px] text-hero-foreground/50">
                <span className="animate-glow-pulse size-1.5 rounded-full bg-neon" />
                {t["hero.onAir"]}
              </span>
            )}
          </div>

          <h2 className="text-balance mt-3 font-display text-2xl font-bold leading-tight sm:text-4xl">
            {event.title}
          </h2>

          {event.description.length > 0 && (
            <p className="mt-3 leading-relaxed text-hero-foreground/75 sm:text-lg">
              {event.description}
            </p>
          )}

          {event.lineup.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {event.lineup.map((name) => (
                <span
                  key={name}
                  className="rounded-full border border-neon/30 px-3 py-1 text-sm text-hero-foreground/85"
                >
                  {name}
                </span>
              ))}
            </div>
          )}

          <div className="mt-6 grid gap-3.5 border-t border-hero-foreground/10 pt-6 text-base sm:text-lg">
            <Detail icon={<CalendarDays className="size-5" />}>{formatDay(event)}</Detail>
            <Detail icon={<Clock className="size-5" />}>{timeText(event)}</Detail>
            {venueText(event).length > 0 && (
              <Detail icon={<MapPin className="size-5" />}>{venueText(event)}</Detail>
            )}
            {event.price.length > 0 && (
              <Detail icon={<Ticket className="size-5" />}>
                {`${t["event.entry"]} ${event.price}`.trim()}
              </Detail>
            )}
          </div>

          <div className="mt-7 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            {design.show.countdown ? <Countdown target={eventDate(event)} /> : <span />}
            <EventActions event={event} size="large" />
          </div>

          {event.note.length > 0 && (
            <p className="mt-5 rounded-xl border border-neon/20 bg-neon/5 px-4 py-3 text-base text-hero-foreground/85">
              {event.note}
            </p>
          )}
        </div>

        <p className="mt-8 max-w-xl leading-relaxed text-hero-foreground/65">{t["hero.blurb"]}</p>
      </Container>

      <EqualizerBars className="absolute inset-x-0 bottom-0 h-24" />
    </section>
  );
}
