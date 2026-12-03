import { useTexts } from "@/components/site/design-context";
import { Quote } from "lucide-react";
import type { ReactElement } from "react";

import { Reveal, WaveLine } from "@/components/site/stage-decor";
import type { AboutContent } from "@/lib/about";

export function About({ content }: { content: AboutContent }): ReactElement {
  const t = useTexts();
  return (
    <section id="about" className="scroll-mt-24">
      <div className="grid gap-8 sm:grid-cols-[1.2fr_1fr] sm:items-center">
        <Reveal>
          {t["about.label"] !== "" && (
            <p className="mono-nums inline-flex items-center gap-2 text-xs tracking-widest text-neon">
              <span className="animate-glow-pulse size-1.5 rounded-full bg-neon" />
              <span className="section-number">{t["about.label"]}</span>
            </p>
          )}
          <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            {content.title}
          </h2>
          <WaveLine className="mt-4 h-6 max-w-[12rem] opacity-60" />
          <p className="mt-4 whitespace-pre-line text-lg leading-relaxed text-muted-foreground">
            {content.text}
          </p>
          {content.note.length > 0 && (
            <p className="mt-4 whitespace-pre-line leading-relaxed text-muted-foreground">
              {content.note}
            </p>
          )}
        </Reveal>

        {content.quote.length > 0 && (
          <Reveal delay={120}>
            <figure className="signal-ring relative rounded-3xl border border-neon/25 bg-card p-6 sm:p-8">
              <Quote className="size-7 text-neon" />
              <blockquote className="mt-3 whitespace-pre-line font-display text-lg leading-relaxed">
                {content.quote}
              </blockquote>
              {content.signature.length > 0 && (
                <figcaption className="mono-nums mt-4 text-sm text-muted-foreground">
                  {`— ${content.signature}`}
                </figcaption>
              )}
            </figure>
          </Reveal>
        )}
      </div>
    </section>
  );
}
