import { useTexts } from "@/components/site/design-context";
import type { ReactElement } from "react";

import { Reveal, SectionHead } from "@/components/site/stage-decor";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { FaqItem } from "@/lib/faq";

export function Faq({ items }: { items: Array<FaqItem> }): ReactElement {
  const t = useTexts();
  return (
    <section id="faq" className="scroll-mt-24">
      <Reveal>
        <SectionHead index={t["faq.label"]} title={t["faq.title"]} />
      </Reveal>

      <Accordion
        type="single"
        collapsible
        className="mt-8 rounded-3xl border border-border bg-card px-5"
      >
        {items.map((item) => (
          <AccordionItem key={item.id} value={item.id}>
            <AccordionTrigger className="text-right text-base font-medium">
              {item.q}
            </AccordionTrigger>
            <AccordionContent className="text-base leading-relaxed text-muted-foreground">
              {item.a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
