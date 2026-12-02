import { CirclePlay, Mail } from "lucide-react";
import type { ReactElement } from "react";

import { BrandMark } from "@/components/site/brand";
import { Container, EqualizerBars, GridBackdrop, WaveRule } from "@/components/site/stage-decor";
import { SITE } from "@/lib/site";

const YOUTUBE_CHANNEL = "https://www.youtube.com/channel/UCLgr-bi3sBu3OcxhSKxqF1A";

export function SiteFooter(): ReactElement {
  return (
    <footer className="console relative overflow-hidden pt-12 pb-24 text-center text-hero-foreground">
      <GridBackdrop />

      <Container className="relative z-10">
        <div className="signal-ring animate-drift mx-auto size-28 rounded-full">
          <BrandMark className="size-full rounded-full" />
        </div>
        <p className="neon-text mt-3 font-display text-2xl font-extrabold">{SITE.name}</p>
        <p className="mono-nums mt-1 text-xs tracking-wider text-hero-foreground/50">
          {SITE.tagline}
        </p>

        <WaveRule className="mx-auto mt-6 max-w-[14rem]" />

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a
            href="#contact"
            className="neon-glow inline-flex h-11 items-center gap-2 rounded-xl bg-neon px-5 font-semibold text-ink transition-transform hover:scale-[1.04]"
          >
            <Mail className="size-4" />
            שליחת הודעה
          </a>
          <a
            href={YOUTUBE_CHANNEL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-hero-foreground/20 px-5 font-medium transition-colors hover:border-neon/60 hover:text-neon"
          >
            <CirclePlay className="size-4" />
            יוטיוב
          </a>
        </div>

        <p className="mono-nums mt-8 text-[11px] text-hero-foreground/30">
          {`© ${String(new Date().getFullYear())} ${SITE.name} · כל הזכויות שמורות`}
        </p>
        <p className="mt-2 text-[11px] text-hero-foreground/25">
          האתר נערך ע״י חנן - עורכים את המציאות מחדש.
        </p>
      </Container>

      <EqualizerBars className="absolute inset-x-0 bottom-0 h-16 opacity-60" />
    </footer>
  );
}
