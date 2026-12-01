import { Quote } from "lucide-react";
import type { ReactElement } from "react";

import { Reveal, WaveLine } from "@/components/site/stage-decor";
import { SITE } from "@/lib/site";

export function About(): ReactElement {
  return (
    <section id="about" className="scroll-mt-24">
      <div className="grid gap-8 sm:grid-cols-[1.2fr_1fr] sm:items-center">
        <Reveal>
          <p className="mono-nums inline-flex items-center gap-2 text-xs tracking-widest text-neon">
            <span className="animate-glow-pulse size-1.5 rounded-full bg-neon" />
            03 / ABOUT
          </p>
          <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            {`על ${SITE.name}`}
          </h2>
          <WaveLine className="mt-4 h-6 max-w-[12rem] opacity-60" />
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{SITE.blurb}</p>
          <p className="mt-4 leading-relaxed text-muted-foreground">{SITE.promise}</p>
        </Reveal>

        <Reveal delay={120}>
          <figure className="signal-ring relative rounded-3xl border border-neon/25 bg-card p-6 sm:p-8">
            <Quote className="size-7 text-neon" />
            <blockquote className="mt-3 font-display text-lg leading-relaxed">
              {SITE.nameStory}
            </blockquote>
            <figcaption className="mono-nums mt-4 text-sm text-muted-foreground">
              {`— ${SITE.shortName}`}
            </figcaption>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}
