import type { ReactElement } from "react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SITE } from "@/lib/site";

const FAQ = [
  {
    q: "צריך להירשם מראש?",
    a: "לא חייבים. אפשר להגיע ולשלם בכניסה. בערבים עמוסים כדאי להתקשר לקו המידע ולוודא שיש מקום.",
  },
  {
    q: "יש הפרדה?",
    a: "כן. בכל האירועים יש ישיבה בהפרדה.",
  },
  {
    q: "איך משלמים?",
    a: "התשלום בכניסה לאירוע. לפרטים על אמצעי התשלום אפשר להתקשר לקו המידע.",
  },
  {
    q: "יש חניה במקום?",
    a: "ברוב המקומות יש חניה בחצר או בסביבה הקרובה. פרטי החניה המדויקים נמסרים בקו המידע לפני כל אירוע.",
  },
  {
    q: "כמה זמן נמשך הערב?",
    a: "בדרך כלל כשלוש שעות, כולל הפסקה קצרה באמצע.",
  },
  {
    q: "אפשר להזמין אתכם לאירוע פרטי?",
    a: "בהחלט. אפשר להשאיר הודעה בקו המידע ונחזור אליכם עם הפרטים.",
  },
  {
    q: "איך אדע על אירועים חדשים?",
    a: `השאירו שם וטלפון בטופס שבעמוד, או התקשרו לקו המידע ${SITE.infoLine} לשמוע עדכון.`,
  },
];

export function Faq(): ReactElement {
  return (
    <section id="faq" className="scroll-mt-24">
      <div className="text-center">
        <h2 className="font-display text-3xl font-bold">שאלות נפוצות</h2>
      </div>

      <Accordion type="single" collapsible className="mt-7 rounded-3xl bg-card px-5 shadow-sm">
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
