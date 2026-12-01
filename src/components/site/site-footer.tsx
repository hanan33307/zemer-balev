import { CirclePlay, MessageCircle, Phone } from "lucide-react";
import type { ReactElement } from "react";

import { BrandMark } from "@/components/site/brand";
import { WaveRule } from "@/components/site/stage-decor";
import { SITE, telHref, whatsappHref } from "@/lib/site";

const YOUTUBE_CHANNEL = "https://www.youtube.com/channel/UCLgr-bi3sBu3OcxhSKxqF1A";

export function SiteFooter(): ReactElement {
  return (
    <footer className="stage-surface mt-4 rounded-[2rem] px-6 py-10 text-center text-hero-foreground">
      <BrandMark className="mx-auto h-28" tone="onDark" />
      <p className="mt-3 font-display text-2xl font-bold text-gold">{SITE.name}</p>
      <p className="mt-1 text-sm text-hero-foreground/60">{SITE.tagline}</p>

      <WaveRule className="mx-auto mt-6 max-w-xs" />

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <a
          href={telHref(SITE.infoLine)}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-gold px-5 font-semibold text-ink"
        >
          <Phone className="size-4" />
          <span dir="ltr">{SITE.infoLine}</span>
        </a>
        <a
          href={whatsappHref("שלום, אשמח לפרטים")}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 items-center gap-2 rounded-full border border-hero-foreground/25 px-5 font-medium"
        >
          <MessageCircle className="size-4" />
          וואטסאפ
        </a>
        <a
          href={YOUTUBE_CHANNEL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 items-center gap-2 rounded-full border border-hero-foreground/25 px-5 font-medium"
        >
          <CirclePlay className="size-4" />
          יוטיוב
        </a>
      </div>

      <p className="mt-8 text-sm text-hero-foreground/50">{SITE.tagline}</p>
      <p className="mt-2 text-xs text-hero-foreground/35">
        {`© ${String(new Date().getFullYear())} ${SITE.name} · כל הזכויות שמורות`}
      </p>
    </footer>
  );
}
