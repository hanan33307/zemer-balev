import { Heart, MicVocal, Sparkles } from "lucide-react";
import type { ReactElement } from "react";

import { WaveRule } from "@/components/site/stage-decor";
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
      <div className="text-center">
        <h2 className="font-display text-3xl font-bold sm:text-4xl">השירותים שלנו</h2>
        <p className="mt-2 text-muted-foreground">מוזיקה חיה שמתאימה את עצמה לאירוע, לא להפך</p>
        <WaveRule className="mx-auto mt-5 max-w-xs" />
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {SERVICES.map((service) => (
          <article
            key={service.id}
            className="group flex flex-col rounded-3xl border border-border/70 bg-card p-6 transition-all hover:-translate-y-1 hover:border-gold/60 hover:shadow-lg"
          >
            <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary transition-colors group-hover:bg-gold group-hover:text-ink">
              <ServiceIcon icon={service.icon} />
            </span>
            <h3 className="mt-4 font-display text-xl font-bold">{service.title}</h3>
            <p className="mt-2 flex-1 leading-relaxed text-muted-foreground">{service.text}</p>
            <a
              href="#contact"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
            >
              לקבלת הצעה
              <span aria-hidden="true">←</span>
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}
