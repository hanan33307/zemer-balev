import { createFileRoute } from "@tanstack/react-router";
import type { ReactElement } from "react";

import { SITE } from "@/lib/site";

export const Route = createFileRoute("/accessibility")({
  staticData: { sitemap: true },
  head: () => ({ meta: [{ title: `הצהרת נגישות · ${SITE.name}` }] }),
  component: AccessibilityStatement,
});

const UPDATED = "2 בדצמבר 2026";

// Israeli regulations require a named contact for accessibility; fill these in when known.
interface Coordinator {
  name: string;
  phone: string;
  email: string;
}

const COORDINATOR: Coordinator = {
  name: "",
  phone: "",
  email: "",
};

const DONE = [
  "תפריט נגישות בפינה השמאלית התחתונה: הגדלת טקסט, ניגודיות גבוהה, גווני אפור, הדגשת קישורים, גופן קריא ועצירת אנימציות.",
  "ניווט באמצעות מקלדת, כולל קישור דילוג לתוכן המרכזי וסימון ברור של הרכיב שבמיקוד.",
  "אתר המותאם לתצוגה בטלפון נייד, בטאבלט ובמחשב.",
  "כיווניות ושפה מוגדרות (עברית, מימין לשמאל), ותוויות לשדות הטפסים.",
];

function AccessibilityStatement(): ReactElement {
  const hasCoordinator = COORDINATOR.name.length > 0;
  return (
    <main id="main-content" className="mx-auto max-w-2xl px-4 py-10 leading-relaxed">
      <h1 className="font-display text-3xl font-extrabold">הצהרת נגישות</h1>
      <p className="mt-4">
        ב{SITE.name} חשוב לנו שכל אחד יוכל להשתמש באתר בנוחות ובכבוד, גם אנשים עם מוגבלות. אנו
        פועלים להנגיש את האתר בהתאם לתקנות שוויון זכויות לאנשים עם מוגבלות (התאמות נגישות
        לשירות), התשע״ג-2013, ולתקן הישראלי ת״י 5568 ברמה AA.
      </p>

      <h2 className="mt-8 font-display text-xl font-bold">התאמות שבוצעו באתר</h2>
      <ul className="mt-3 list-disc space-y-2 pr-5">
        {DONE.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <h2 className="mt-8 font-display text-xl font-bold">מגבלות ידועות</h2>
      <p className="mt-3">
        ייתכן שחלקים מסוימים באתר עדיין אינם מונגשים במלואם. בפרט, סרטונים המוטמעים מיוטיוב עשויים
        להיות ללא כתוביות או תיאור קולי.
      </p>

      <h2 className="mt-8 font-display text-xl font-bold">פנייה בנושא נגישות</h2>
      <p className="mt-3">
        נתקלתם בקושי, או שאתם זקוקים להתאמה? נשמח לשמוע ולטפל. כדאי לציין באיזה עמוד הייתה הבעיה
        ובאיזה דפדפן או מכשיר השתמשתם.
      </p>
      {hasCoordinator && (
        <ul className="mt-3 space-y-1">
          <li>{`רכז הנגישות: ${COORDINATOR.name}`}</li>
          {COORDINATOR.phone.length > 0 && (
            <li>
              טלפון:{" "}
              <a dir="ltr" href={`tel:${COORDINATOR.phone}`} className="underline">
                {COORDINATOR.phone}
              </a>
            </li>
          )}
          {COORDINATOR.email.length > 0 && (
            <li>
              מייל:{" "}
              <a dir="ltr" href={`mailto:${COORDINATOR.email}`} className="underline">
                {COORDINATOR.email}
              </a>
            </li>
          )}
        </ul>
      )}
      <p className="mt-3">
        אפשר לפנות גם דרך{" "}
        <a href="/#contact" className="text-primary underline">
          טופס יצירת הקשר באתר
        </a>
        .
      </p>

      <p className="mt-8 text-sm text-muted-foreground">{`ההצהרה עודכנה בתאריך ${UPDATED}.`}</p>
      <a href="/" className="mt-4 inline-block text-primary underline">
        חזרה לאתר
      </a>
    </main>
  );
}
