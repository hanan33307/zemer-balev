import { MessageCircle, Phone } from "lucide-react";
import type { ReactElement } from "react";

import { WaveRule } from "@/components/site/stage-decor";
import { SITE, telHref, whatsappHref } from "@/lib/site";

export function SiteFooter(): ReactElement {
  return (
    <footer className="mt-4 rounded-[2rem] bg-hero px-6 py-10 text-center text-hero-foreground">
      <p className="font-display text-2xl font-bold text-gold">{SITE.name}</p>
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
          href={whatsappHref("שלום, אשמח לפרטים על האירועים")}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 items-center gap-2 rounded-full border border-hero-foreground/25 px-5 font-medium"
        >
          <MessageCircle className="size-4" />
          וואטסאפ
        </a>
      </div>

      <p className="mt-8 text-sm text-hero-foreground/50">ניגון אחד מחבר לבבות</p>
    </footer>
  );
}
