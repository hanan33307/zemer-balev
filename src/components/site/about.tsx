import { Quote } from "lucide-react";
import type { ReactElement } from "react";

import { SITE } from "@/lib/site";

export function About(): ReactElement {
  return (
    <section id="about" className="scroll-mt-24">
      <div className="grid gap-8 sm:grid-cols-[1.2fr_1fr] sm:items-center">
        <div>
          <p className="text-sm font-semibold tracking-wide text-primary">מי אנחנו</p>
          <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
            {`על ${SITE.name}`}
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{SITE.blurb}</p>
          <p className="mt-4 leading-relaxed text-muted-foreground">{SITE.promise}</p>
        </div>

        <figure className="relative rounded-3xl border border-gold/30 bg-card p-6 sm:p-8">
          <Quote className="size-7 text-gold" />
          <blockquote className="mt-3 font-display text-lg leading-relaxed">
            {SITE.nameStory}
          </blockquote>
          <figcaption className="mt-4 text-sm text-muted-foreground">
            {`— ${SITE.shortName}`}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
