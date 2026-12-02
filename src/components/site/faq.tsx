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
    q: "איך מזמינים אתכם לאירוע?",
    a: "ממלאים את הטופס שבעמוד — סוג האירוע, שם, טלפון ומייל — ונחזור אליכם עם כל הפרטים.",
  },
  {
    q: "לאילו אירועים אתם מגיעים?",
    a: "ערבי שירה וזיצים, ליווי חופות, תפילות חג, אירועים קהילתיים ושמחות פרטיות.",
  },
  {
    q: "אפשר להתאים את המוזיקה לאירוע שלנו?",
    a: "בהחלט. אנחנו בונים את הערב יחד אתכם — סגנון, ניגונים ועוצמה שמתאימים לקהל ולאווירה שאתם רוצים.",
  },
  {
    q: "צריך להירשם מראש לערב שירה?",
    a: "תלוי באירוע. הפרטים המלאים מתפרסמים כאן בעמוד לפני כל ערב.",
  },
  {
    q: "איך אדע על אירועים חדשים?",
    a: "על ידי השארת פרטים בטופס ההרשמה לעדכונים שבעמוד, תקבלו בל״נ מייל מהאתר על עדכונים ואירועים חדשים.",
  },
];

export function Faq(): ReactElement {
  return (
    <section id="faq" className="scroll-mt-24">
      <Reveal>
        <SectionHead index="08 / FAQ" title="שאלות נפוצות" />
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
