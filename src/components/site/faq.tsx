import type { ReactElement } from "react";

import { Reveal, SectionHead } from "@/components/site/stage-decor";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FAQ = [
  {
    q: "למי מיועדים האירועים?",
    a: "האירועים שמתפרסמים כאן באתר פתוחים לציבור הרחב.",
  },
  {
    q: "איפה רואים מתי האירוע הקרוב?",
    a: "התאריכים והפרטים של האירועים הקרובים מתפרסמים כאן באתר. כשעדיין אין תאריך, אפשר להשאיר פרטים ונעדכן.",
  },
  {
    q: "צריך להירשם מראש לאירוע?",
    a: "תלוי באירוע. הפרטים המלאים מתפרסמים כאן בעמוד לפני כל אירוע.",
  },
  {
    q: "איך אדע על אירועים חדשים?",
    a: "על ידי השארת פרטים בטופס ההרשמה לעדכונים שבעמוד, תקבלו בל״נ מייל מהאתר על עדכונים ואירועים חדשים.",
  },
  {
    q: "אפשר לבקש שיר לאירוע?",
    a: "בשמחה. שולחים את הבקשה בטופס בקשות השירים שבעמוד.",
  },
];

export function Faq(): ReactElement {
  return (
    <section id="faq" className="scroll-mt-24">
      <Reveal>
        <SectionHead index="FAQ" title="שאלות נפוצות" />
      </Reveal>

      <Accordion
        type="single"
        collapsible
        className="mt-8 rounded-3xl border border-border bg-card px-5"
      >
        {FAQ.map((item) => (
          <AccordionItem key={item.q} value={item.q}>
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
