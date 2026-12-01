import { Quote } from "lucide-react";
import type { ReactElement } from "react";

import { Reveal, SectionHead } from "@/components/site/stage-decor";
import { TESTIMONIALS } from "@/lib/content";

export function Testimonials(): ReactElement {
  return (
    <section id="testimonials" className="scroll-mt-24">
      <Reveal>
        <SectionHead index="05 / FEEDBACK" title="לקוחות ממליצים" />
      </Reveal>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {TESTIMONIALS.map((item, i) => (
          <Reveal key={item.id} delay={i * 90} className="h-full">
            <figure className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-neon/50">
              <span
                aria-hidden="true"
                className="absolute inset-y-0 right-0 w-px"
                style={{
                  background:
                    "linear-gradient(180deg, transparent, color-mix(in oklch, var(--neon) 60%, transparent), transparent)",
                }}
              />
              <Quote className="size-6 text-neon" />
              <blockquote className="mt-3 flex-1 leading-relaxed">{item.quote}</blockquote>
              <figcaption className="mt-5 border-t border-border pt-4">
                <p className="font-semibold">{item.name}</p>
                <p className="text-sm text-muted-foreground">{item.role}</p>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
