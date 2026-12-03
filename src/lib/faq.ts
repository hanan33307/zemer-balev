import { z } from "zod";

const faqItemSchema = z.object({
  id: z.string().min(1).max(60),
  q: z
    .string()
    .trim()
    .min(1, { message: "נא למלא שאלה, או למחוק את השורה הריקה" })
    .max(200, { message: "השאלה ארוכה מדי" }),
  a: z
    .string()
    .trim()
    .min(1, { message: "נא למלא תשובה לכל שאלה" })
    .max(1000, { message: "התשובה ארוכה מדי" }),
  // Kept in the admin area without being shown on the site.
  hidden: z.boolean().default(false),
});

export const faqSchema = z.object({
  items: z.array(faqItemSchema).max(30, { message: "אפשר עד 30 שאלות" }),
});

export type FaqItem = z.infer<typeof faqItemSchema>;

export function shownQuestions(items: ReadonlyArray<FaqItem>): Array<FaqItem> {
  return items.filter((item) => !item.hidden);
}

export const DEFAULT_FAQ: Array<FaqItem> = [
  {
    id: "faq-1",
    hidden: false,
    q: "למי מיועדים האירועים?",
    a: "האירועים שמתפרסמים כאן באתר פתוחים לציבור הרחב.",
  },
  {
    id: "faq-2",
    hidden: false,
    q: "איפה רואים מתי האירוע הקרוב?",
    a: "התאריכים והפרטים של האירועים הקרובים מתפרסמים כאן באתר. כשעדיין אין תאריך, אפשר להשאיר פרטים ונעדכן.",
  },
  {
    id: "faq-3",
    hidden: false,
    q: "צריך להירשם מראש לאירוע?",
    a: "תלוי באירוע. הפרטים המלאים מתפרסמים כאן בעמוד לפני כל אירוע.",
  },
  {
    id: "faq-4",
    hidden: false,
    q: "איך אדע על אירועים חדשים?",
    a: "על ידי השארת פרטים בטופס ההרשמה לעדכונים שבעמוד, תקבלו בל״נ מייל מהאתר על עדכונים ואירועים חדשים.",
  },
  {
    id: "faq-5",
    hidden: false,
    q: "אפשר לבקש שיר לאירוע?",
    a: "בשמחה. שולחים את הבקשה בטופס בקשות השירים שבעמוד.",
  },
];
