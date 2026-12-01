import { Quote } from "lucide-react";
import type { ReactElement } from "react";

import { TESTIMONIALS } from "@/lib/content";

export function Testimonials(): ReactElement {
  return (
    <section id="testimonials" className="scroll-mt-24">
      <div className="text-center">
        <h2 className="font-display text-3xl font-bold sm:text-4xl">לקוחות ממליצים</h2>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {TESTIMONIALS.map((item) => (
          <figure
            key={item.id}
            className="flex flex-col rounded-3xl bg-card p-6 shadow-sm ring-1 ring-border/60"
          >
            <Quote className="size-6 text-gold" />
            <blockquote className="mt-3 flex-1 leading-relaxed">{item.quote}</blockquote>
            <figcaption className="mt-5 border-t border-border/70 pt-4">
              <p className="font-semibold">{item.name}</p>
              <p className="text-sm text-muted-foreground">{item.role}</p>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
