import { CalendarDays, Clock, MapPin, Ticket } from "lucide-react";
import type { ReactElement, ReactNode } from "react";

import { Countdown } from "@/components/site/countdown";
import { useDesign } from "@/components/site/design-context";
import { FloatingNotes } from "@/components/site/effects";
import { EventActions } from "@/components/site/event-actions";
import { EventNotice } from "@/components/site/event-notice";
import { JoinBar } from "@/components/site/join-bar";
import { ProjectChip } from "@/components/site/project-chip";
import {
  Container,
  EqualizerBars,
  GridBackdrop,
  ScanSweep,
  WaveLine,
} from "@/components/site/stage-decor";
import { EnergyBeams, StageLights } from "@/components/site/stage-lights";
import { stageEnergy } from "@/lib/community";
import type { PublicCommunity } from "@/lib/community";
import { eventDate, formatDay, timeText, venueText } from "@/lib/events";
import type { ShowEvent } from "@/lib/events";
import { accentVars } from "@/lib/series";

function Detail({ icon, children }: { icon: ReactNode; children: string }): ReactElement {
  return (
    <div className="flex items-start gap-2.5">
      <span className="mt-0.5 shrink-0 text-neon">{icon}</span>
      <span className="min-w-0 text-hero-foreground/85">{children}</span>
    </div>
  );
}

export function Hero({
  event,
  ended = false,
  community,
}: {
  event: ShowEvent;
  ended?: boolean;
  // Left out in previews, where nobody can answer.
  community?: PublicCommunity;
}): ReactElement {
  const design = useDesign();
  const energy = design.show.energy && !ended ? stageEnergy(eventDate(event), new Date()) : 0;
  const t = design.texts;
  return (
    <section
      id="top"
      style={accentVars(event.accent)}
      data-energy={energy}
      className="console stage relative overflow-hidden text-hero-foreground"
    >
      <GridBackdrop />
      <ScanSweep />
      {design.show.heroNotes && <FloatingNotes />}
      {energy > 0 && <EnergyBeams energy={energy} />}
      {design.show.lights && <StageLights />}

      <Container className="relative z-10 pt-7 pb-24 sm:pt-20 sm:pb-32">
        <div className="animate-rise-in">
          {t["hero.badge"] !== "" && (
            <p className="mono-nums inline-flex items-center gap-2 rounded-full border border-neon/30 bg-neon/10 px-3.5 py-1.5 text-xs tracking-normal sm:tracking-[0.2em] text-neon">
              <span className="animate-glow-pulse size-1.5 shrink-0 rounded-full bg-neon" />
              {t["hero.badge"]}
            </p>
          )}

          <h1 className="text-balance mt-4 font-display text-3xl font-extrabold leading-tight tracking-normal sm:mt-5 sm:text-6xl">
            {t["brand.name"].split(" ").map((word, i) => (
              <span key={`${String(i)}-${word}`}>
                {i > 0 && " "}
                <span className="word-in" style={{ animationDelay: `${String(0.15 + i * 0.22)}s` }}>
                  {word}
                </span>
              </span>
            ))}
          </h1>
          <p className="neon-text mt-2 font-display text-lg font-semibold sm:mt-3 sm:text-2xl">
            {t["brand.tagline"]}
          </p>

          <WaveLine className="mt-4 h-6 sm:mt-6 sm:h-8 max-w-sm opacity-70" />
        </div>

        <div
          className="signal-ring animate-rise-in glass-dark mt-6 rounded-3xl p-4 sm:mt-10 sm:p-7"
          style={{ animationDelay: "0.1s" }}
        >
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2 sm:flex sm:items-center sm:justify-between sm:gap-3">
            <p className="min-w-0 font-display text-sm font-semibold text-neon sm:text-xl">
              {event.kicker.length > 0 ? event.kicker : t["hero.fallbackKicker"]}
            </p>
            {t["hero.onAir"] !== "" && (
              <span className="mono-nums flex shrink-0 items-center gap-1.5 text-xs text-hero-foreground/70">
                <span className="animate-glow-pulse size-1.5 shrink-0 rounded-full bg-neon" />
                {t["hero.onAir"]}
              </span>
            )}
          </div>

          <div className="mb-3 empty:hidden">
            <ProjectChip event={event} />
          </div>

          {!ended && <EventNotice text={event.notice} />}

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
                  className="max-w-full rounded-full border border-neon/30 px-3 py-1 text-sm text-hero-foreground/85"
                >
                  {name}
                </span>
              ))}
            </div>
          )}

          <div className="mt-4 grid gap-3 border-t border-hero-foreground/10 pt-4 sm:mt-6 sm:gap-3.5 sm:pt-6 text-base sm:text-lg">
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

          {ended ? (
            <p className="mt-5 font-display text-lg font-semibold text-neon">{t["event.ended"]}</p>
          ) : (
            <div className="mt-5 flex min-w-0 flex-col gap-5 sm:mt-7 sm:gap-6 lg:flex-row lg:items-end lg:justify-between">
              {design.show.countdown ? <Countdown target={eventDate(event)} /> : <span />}
              <EventActions event={event} size="large" />
            </div>
          )}

          {!ended && community !== undefined && community.event === event.id && (
            <JoinBar event={event} community={community} />
          )}

          {event.note.length > 0 && (
            <p className="mt-5 rounded-xl border border-neon/20 bg-neon/5 px-4 py-3 text-base text-hero-foreground/85">
              {event.note}
            </p>
          )}
        </div>

        <p className="mt-5 max-w-xl sm:mt-8 leading-relaxed text-hero-foreground/65">
          {t["hero.blurb"]}
        </p>
      </Container>

      <EqualizerBars className="absolute inset-x-0 bottom-0 h-24" />
    </section>
  );
}
