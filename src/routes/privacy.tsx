import { createFileRoute } from "@tanstack/react-router";
import type { ReactElement } from "react";

import { SITE } from "@/lib/site";

export const Route = createFileRoute("/privacy")({
  staticData: { sitemap: true },
  head: () => ({ meta: [{ title: `מדיניות פרטיות · ${SITE.name}` }] }),
  component: PrivacyPolicy,
});

const UPDATED = "2 בדצמבר 2026";

const SECTIONS: Array<{ title: string; items: Array<string> }> = [
  {
    title: "איזה מידע נאסף",
    items: [
      "טופס יצירת קשר: שם, טלפון, כתובת מייל ותוכן ההודעה.",
      "בקשת שיר: שם השיר, ושם אם בחרתם לכתוב אותו.",
      "פירגון: שם, תיאור קצר אם נכתב, ותוכן הפירגון. פירגון שאושר מתפרסם באתר עם השם והתיאור.",
      "הרשמה לעדכונים: שם וכתובת מייל.",
      "אישור הגעה: התשובה שבחרתם בקישור שקיבלתם במייל.",
      "הגנה מפני שימוש לרעה: טביעה מוצפנת של כתובת האינטרנט, לצורך הגבלת מספר הניסיונות בזמן קצר.",
    ],
  },
  {
    title: "לשם מה המידע משמש",
    items: [
      "כדי לחזור אל מי שפנה, לשלוח עדכונים על אירועים למי שנרשם, להיערך לאירועים ולהגן על האתר.",
      "אין חובה חוקית למסור מידע. בלי הפרטים המסומנים כנדרשים בטופס לא נוכל לטפל בפנייה.",
      "איננו מוכרים את המידע.",
    ],
  },
  {
    title: "שירותים חיצוניים",
    items: [
      "האתר ומסד הנתונים מאוחסנים בשירותים של Lovable ושל ספקים הפועלים מטעמה.",
      "המיילים נשלחים באמצעות שירותי Google.",
      "הסרטונים והתמונות שלהם מגיעים מ-YouTube, והגופנים מ-Google Fonts. שירותים אלו עשויים לקבל מידע טכני מהמכשיר, כגון כתובת האינטרנט.",
      "קישורים לניווט ולשיתוף מעבירים לאתרים חיצוניים, הפועלים לפי המדיניות שלהם.",
    ],
  },
  {
    title: "שמירה במכשיר שלכם",
    items: [
      "בחירת מצב התצוגה והגדרות הנגישות נשמרות בדפדפן שלכם.",
      "ספק האחסון עשוי להציב עוגייה טכנית לצורכי אבטחה.",
    ],
  },
  {
    title: "הזכויות שלכם",
    items: [
      "אפשר לבקש לעיין במידע עליכם, לתקן אותו או למחוק אותו, דרך טופס יצירת הקשר באתר.",
      "אפשר להסיר את עצמכם מרשימת העדכונים בכל עת, בקישור שבתחתית המייל.",
    ],
  },
];

function PrivacyPolicy(): ReactElement {
  return (
    <main id="main-content" className="mx-auto max-w-2xl px-4 py-10 leading-relaxed">
      <h1 className="font-display text-3xl font-extrabold">מדיניות פרטיות</h1>
      <p className="mt-4">{`כאן מוסבר איזה מידע נאסף באתר של ${SITE.name} ומה נעשה בו.`}</p>

      {SECTIONS.map((section) => (
        <section key={section.title}>
          <h2 className="mt-8 font-display text-xl font-bold">{section.title}</h2>
          <ul className="mt-3 list-disc space-y-2 pr-5">
            {section.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ))}

      <p className="mt-8 text-sm text-muted-foreground">{`המדיניות עודכנה בתאריך ${UPDATED}.`}</p>
      <a href="/" className="mt-4 inline-block text-primary underline">
        חזרה לאתר
      </a>
    </main>
  );
}
