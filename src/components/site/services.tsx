import { Heart, MicVocal, Sparkles } from "lucide-react";
import type { ReactElement } from "react";

import { followPointer } from "@/components/site/effects";
import { Reveal, SectionHead } from "@/components/site/stage-decor";
import { SERVICES } from "@/lib/content";
import type { Service } from "@/lib/content";

function ServiceIcon({ icon }: { icon: Service["icon"] }): ReactElement {
  if (icon === "chuppah") {
    return <Heart className="size-6" />;
  }
  if (icon === "prayer") {
    return <Sparkles className="size-6" />;
  }
  return <MicVocal className="size-6" />;
}

export function Services(): ReactElement {
  return (
    <section id="services" className="scroll-mt-24">
      <Reveal>
        <SectionHead
          index="01 / SERVICES"
          title="השירותים שלנו"
          subtitle="מוזיקה חיה שמתאימה את עצמה לאירוע, לא להפך"
        />
      </Reveal>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {SERVICES.map((service, i) => (
          <Reveal key={service.id} delay={i * 160} className="h-full">
            <article onPointerMove={followPointer} className="spotlight group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-neon/60 hover:shadow-[0_20px_50px_-20px_color-mix(in_oklch,var(--neon)_45%,transparent)]">
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-px opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                style={{
                  background:
                    "linear-gradient(90deg, transparent, color-mix(in oklch, var(--neon) 85%, transparent), transparent)",
                }}
              />
              <div className="flex items-center justify-between">
                <span className="inline-flex size-12 items-center justify-center rounded-2xl border border-neon/25 bg-neon/10 text-primary transition-colors duration-300 group-hover:bg-neon group-hover:text-ink">
                  <ServiceIcon icon={service.icon} />
                </span>
                <span className="mono-nums text-xs text-muted-foreground">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <h3 className="mt-5 font-display text-xl font-bold">{service.title}</h3>
              <p className="mt-2 flex-1 leading-relaxed text-muted-foreground">{service.text}</p>
              <a
                href="#contact"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-transform group-hover:-translate-x-1"
              >
                לקבלת הצעה
                <span aria-hidden="true">←</span>
              </a>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
