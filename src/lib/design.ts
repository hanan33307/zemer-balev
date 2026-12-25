import { z } from "zod";

import { SITE } from "@/lib/site";

// Every fixed text on the public pages, as it was written before it became editable.
// "{שם}" inside a text is replaced by the business name.
export const TEXT_DEFAULTS = {
  "brand.name": SITE.name,
  "brand.shortName": SITE.shortName,
  "brand.tagline": SITE.tagline,

  "hero.badge": "מוזיקה חיה",
  "hero.onAir": "בקרוב",
  "hero.fallbackKicker": "האירוע הקרוב",
  "hero.blurb": SITE.blurb,
  "hero.empty": "התאריכים הבאים בדרך. השאירו פרטים ונעדכן אתכם ראשונים.",
  "event.entry": "כניסה",
  "event.waze": "ניווט בוויז",
  "event.map": "הצגה במפה",
  "event.remind": "תזכורת",
  "event.share": "שיתוף האירוע",
  "event.page": "לעמוד האירוע",
  "event.allEvents": "לכל האירועים",
  "event.ended": "האירוע הזה כבר התקיים.",
  "countdown.title": "ספירה לאחור",
  "countdown.days": "ימים",
  "countdown.hours": "שעות",
  "countdown.minutes": "דקות",
  "countdown.seconds": "שניות",
  "countdown.now": "האירוע מתקיים עכשיו — מוזמנים להצטרף!",

  "events.label": "לוח המפגשים",
  "events.title": "מה היה ומה יהיה",
  "events.subtitle": "כל המפגשים לפי הסדר: מה שכבר היה, ומה שבדרך",
  "events.next": "הקרוב",
  "events.details": "לכל הפרטים",
  "events.earlier": "להצגת מפגשים קודמים",
  "events.soon": "המפגש הבא יפורסם בקרוב",

  "coming.button": "אני מגיע!",
  "coming.count": "כבר {מספר} מגיעים",
  "coming.done": "אני מגיע! לכרטיס שלי",
  "coming.cancel": "לא אוכל להגיע בסוף",
  "ticket.title": "נתראה שם!",
  "ticket.stub": "אני מגיע!",
  "ticket.note": "הכרטיס הוא למזכרת בלבד.",
  "ticket.invite": "עכשיו מביאים חבר",
  "invite.button": "הזמנה אישית לחבר",
  "invite.title": "הזמנה אישית",
  "invite.to": "למפגש",
  "invite.greeting": "קיבלת הזמנה",
  "invite.open": "לכל הפרטים",
  "meter.title": "חבר מביא חבר",
  "meter.left": "עוד {מספר} ואנחנו {יעד}!",
  "meter.done": "הגענו ליעד! תודה לכל מי שהביא חבר.",
  "meter.button": "גם אני מצטרף",
  "vote.label": "הצבעה",
  "vote.subtitle": "בוחרים ניגון אחד בלחיצה",
  "vote.done": "הבחירה נרשמה. אפשר לשנות אותה בלחיצה על ניגון אחר.",

  "about.label": "אודות",

  "videos.label": "תיעודים",
  "videos.title": "תיעודים מאירועים שלנו",
  "videos.subtitle": "גוללים הצידה בין הסרטונים",
  "videos.youtube": "ביוטיוב",

  "gallery.label": "תמונות",
  "gallery.title": "תמונות מהאירועים",
  "gallery.subtitle": "רגעים מהערבים שהיו. לחצו על תמונה כדי להגדיל אותה.",
  "gallery.more": "לעוד תמונות",

  "past.label": "ארכיון",
  "past.title": "אירועים שהיו",
  "past.subtitle": "ערבים שכבר עשינו יחד",
  "past.more": "להצגת כל האירועים שהיו",

  "praise.label": "פירגונים",
  "praise.title": "פירגונים",
  "praise.open": "רוצים לפרגן לנו?",
  "praise.formTitle": "שלחו פירגון",
  "praise.name": "השם שלכם",
  "praise.role": "תיאור קצר",
  "praise.rolePlaceholder": "למשל: אבי החתן",
  "praise.quote": "הפירגון",
  "praise.quotePlaceholder": "ספרו איך היה…",
  "praise.send": "שליחה",
  "praise.cancel": "ביטול",
  "praise.footnote": "הפירגון יפורסם באתר רק אחרי שנעבור עליו.",
  "praise.thanksTitle": "תודה רבה!",
  "praise.thanksText": "הפירגון התקבל ויופיע באתר אחרי שנעבור עליו.",

  "requests.label": "בקשות",
  "requests.title": "איזה ניגון אתם רוצים לשמוע?",
  "requests.subtitle": "כתבו שם של שיר או ניגון, ונשתדל לנגן אותו בערב הקרוב.",
  "requests.songPlaceholder": "שם השיר או הניגון",
  "requests.namePlaceholder": "השם שלכם (לא חובה)",
  "requests.send": "שליחת בקשה",
  "requests.done": "הבקשה נשלחה!",
  "requests.again": "לבקש עוד שיר",
  "requests.popular": "ניגון שמחה\nכי הנה כחומר\nממקומך\nניגון דביקות\nאנא בכח",

  "contact.label": "צור קשר",
  "contact.title": "רוצים לדבר איתנו?",
  "contact.subtitle": "השאירו פרטים ונשתדל לחזור אליכם בהקדם.",
  "contact.name": "שם",
  "contact.phone": "טלפון",
  "contact.email": "מייל",
  "contact.body": "ההודעה",
  "contact.bodyPlaceholder": "מתי האירוע, איפה, וכל מה שחשוב שנדע",
  "contact.send": "שליחה",
  "contact.doneTitle": "ההודעה נשלחה!",
  "contact.doneText": "נחזור אליכם בהקדם.",

  "subscribe.title": "שלא תפספסו ערב",
  "subscribe.subtitle": "השאירו שם וכתובת מייל — נעדכן אתכם במייל לפני כל אירוע, בלי הצפה.",
  "subscribe.name": "שם",
  "subscribe.email": "מייל",
  "subscribe.send": "עדכנו אותי",
  "subscribe.done": "תודה! נרשמתם לעדכונים.",
  "subscribe.footnote": "הכתובת נשמרת רק לעדכונים על אירועים, ואפשר לבקש להסיר בכל עת.",

  "faq.label": "שאלות",
  "faq.title": "שאלות נפוצות",

  "footer.copyright": "{שם} · כל הזכויות שמורות",
  "footer.accessibility": "הצהרת נגישות",
  "footer.privacy": "מדיניות פרטיות",
  "footer.credit": "האתר נערך ע״י חנן - עורכים את המציאות מחדש.",
  "footer.admin": "ניהול",

  "share.invite": "לכל הפרטים",
  "share.title": "שיתוף האירוע",

  "rsvp.prompt": "נשמח לדעת אם תגיעו. לחצו על התשובה שלכם:",
  "rsvp.saved": "תודה, התשובה נרשמה. אפשר לשנות אותה כאן בכל עת.",
  "rsvp.yes": 'בעז"ה אני מתכונן להגיע',
  "rsvp.no": "לא אוכל להגיע הפעם",
  "unsubscribe.prompt": "רוצים להפסיק לקבל הודעות על אירועים חדשים?",
  "unsubscribe.button": "כן, להסיר אותי מהרשימה",
  "unsubscribe.done": "הוסרתם מרשימת העדכונים ולא תקבלו מאיתנו עוד הודעות על אירועים חדשים.",
  "page.back": "חזרה לאתר",

  "seo.title": `${SITE.name} — ${SITE.tagline}`,
  "seo.description":
    "בואו לשיר איתנו! ערבים של שירה, ניגונים ושמחה, שבהם אמונה פוגשת מוזיקה. כל התאריכים והעדכונים כאן.",

  "email.tagline": "שאמונה פוגשת מוזיקה",
  "email.footer": SITE.name,
  "email.button": "לאתר",
  "email.rsvpYes": 'בעז"ה אני מתכונן להגיע',
  "email.rsvpNo": "לא אוכל להגיע הפעם",
  "email.unsubscribe": "לא רוצים לקבל עוד הודעות?",
  "email.unsubscribeLink": "להסרה מהרשימה",
  "email.accent": "#22d3ee",
  "email.background": "#0b1118",

  "privacy.title": "מדיניות פרטיות",
  "privacy.intro": "כאן מוסבר איזה מידע נאסף באתר של {שם} ומה נעשה בו.",
  "privacy.title1": "איזה מידע נאסף",
  "privacy.items1": [
    "טופס יצירת קשר: שם, טלפון, כתובת מייל ותוכן ההודעה.",
    "בקשת שיר: שם השיר, ושם אם בחרתם לכתוב אותו.",
    "פירגון: שם, תיאור קצר אם נכתב, ותוכן הפירגון. פירגון שאושר מתפרסם באתר עם השם והתיאור.",
    "הרשמה לעדכונים: שם וכתובת מייל.",
    "אישור הגעה: התשובה שבחרתם בקישור שקיבלתם במייל.",
    "כפתור 'אני מגיע' והצבעה באתר: התשובה שלכם עם מספר אקראי של המכשיר, בלי שם ובלי פרטים אישיים.",
    "הזמנה אישית: השמות שנכתבו נמצאים רק בתוך הקישור שיצרתם, ואינם נשמרים אצלנו.",
    "הגנה מפני שימוש לרעה: טביעה מוצפנת של כתובת האינטרנט, לצורך הגבלת מספר הניסיונות בזמן קצר.",
  ].join("\n"),
  "privacy.title2": "לשם מה המידע משמש",
  "privacy.items2": [
    "כדי לחזור אל מי שפנה, לשלוח עדכונים על אירועים למי שנרשם, להיערך לאירועים ולהגן על האתר.",
    "אין חובה חוקית למסור מידע. בלי הפרטים המסומנים כנדרשים בטופס לא נוכל לטפל בפנייה.",
    "איננו מוכרים את המידע.",
  ].join("\n"),
  "privacy.title3": "שירותים חיצוניים",
  "privacy.items3": [
    "האתר ומסד הנתונים מאוחסנים בשירותים של Lovable ושל ספקים הפועלים מטעמה.",
    "המיילים נשלחים באמצעות שירותי Google.",
    "הסרטונים והתמונות שלהם מגיעים מ-YouTube, והגופנים מ-Google Fonts. שירותים אלו עשויים לקבל מידע טכני מהמכשיר, כגון כתובת האינטרנט.",
    "קישורים לניווט ולשיתוף מעבירים לאתרים חיצוניים, הפועלים לפי המדיניות שלהם.",
  ].join("\n"),
  "privacy.title4": "שמירה במכשיר שלכם",
  "privacy.items4": [
    "בחירת מצב התצוגה והגדרות הנגישות נשמרות בדפדפן שלכם.",
    "גם המספר האקראי של המכשיר, אישור ההגעה והבחירה בהצבעה נשמרים בדפדפן.",
    "ספק האחסון עשוי להציב עוגייה טכנית לצורכי אבטחה.",
  ].join("\n"),
  "privacy.title5": "הזכויות שלכם",
  "privacy.items5": [
    "אפשר לבקש לעיין במידע עליכם, לתקן אותו או למחוק אותו, דרך טופס יצירת הקשר באתר.",
    "אפשר להסיר את עצמכם מרשימת העדכונים בכל עת, בקישור שבתחתית המייל.",
  ].join("\n"),
  "privacy.updated": "המדיניות עודכנה בתאריך 25 בדצמבר 2026.",

  "access.title": "הצהרת נגישות",
  "access.intro":
    "ב{שם} חשוב לנו שכל אחד יוכל להשתמש באתר בנוחות ובכבוד, גם אנשים עם מוגבלות. אנו פועלים להנגיש את האתר בהתאם לתקנות שוויון זכויות לאנשים עם מוגבלות (התאמות נגישות לשירות), התשע״ג-2013, ולתקן הישראלי ת״י 5568 ברמה AA.",
  "access.doneTitle": "התאמות שבוצעו באתר",
  "access.done": [
    "תפריט נגישות בפינה השמאלית התחתונה: הגדלת טקסט, ניגודיות גבוהה, גווני אפור, הדגשת קישורים, גופן קריא ועצירת אנימציות.",
    "ניווט באמצעות מקלדת, כולל קישור דילוג לתוכן המרכזי וסימון ברור של הרכיב שבמיקוד.",
    "אתר המותאם לתצוגה בטלפון נייד, בטאבלט ובמחשב.",
    "כיווניות ושפה מוגדרות (עברית, מימין לשמאל), ותוויות לשדות הטפסים.",
  ].join("\n"),
  "access.limitsTitle": "מגבלות ידועות",
  "access.limits":
    "ייתכן שחלקים מסוימים באתר עדיין אינם מונגשים במלואם. בפרט, סרטונים המוטמעים מיוטיוב עשויים להיות ללא כתוביות או תיאור קולי.",
  "access.contactTitle": "פנייה בנושא נגישות",
  "access.contact":
    "נתקלתם בקושי, או שאתם זקוקים להתאמה? נשמח לשמוע ולטפל. כדאי לציין באיזה עמוד הייתה הבעיה ובאיזה דפדפן או מכשיר השתמשתם.",
  "access.coordinator": "",
  "access.phone": "",
  "access.email": "",
  "access.formLink": "אפשר לפנות גם דרך טופס יצירת הקשר באתר.",
  "access.updated": "ההצהרה עודכנה בתאריך 2 בדצמבר 2026.",
};

export type TextKey = keyof typeof TEXT_DEFAULTS;
export type Texts = Record<TextKey, string>;

export interface TextField {
  key: TextKey;
  label: string;
  // "optional": may be emptied, and then it is not shown. "lines": one item per line.
  kind?: "optional" | "lines" | "long" | "color";
}

export const TEXT_GROUPS: Array<{ title: string; fields: Array<TextField> }> = [
  {
    title: "שם העסק וסיסמה",
    fields: [
      { key: "brand.name", label: "שם העסק המלא" },
      { key: "brand.shortName", label: "שם קצר (בראש האתר)" },
      { key: "brand.tagline", label: "הסיסמה", kind: "optional" },
    ],
  },
  {
    title: "ראש הדף והאירוע הקרוב",
    fields: [
      { key: "hero.badge", label: "התווית שמעל השם", kind: "optional" },
      { key: "hero.onAir", label: "התווית בפינת כרטיס האירוע", kind: "optional" },
      { key: "hero.fallbackKicker", label: "כותרת הכרטיס כשאין כותרת משנה", kind: "optional" },
      { key: "hero.blurb", label: "הפסקה שמתחת לכרטיס", kind: "optional" },
      { key: "hero.empty", label: "ההודעה כשאין אירוע קרוב", kind: "long" },
      { key: "event.entry", label: "המילה שלפני המחיר", kind: "optional" },
    ],
  },
  {
    title: "כפתורי האירוע והספירה לאחור",
    fields: [
      { key: "event.waze", label: "כפתור הניווט" },
      { key: "event.map", label: "כפתור המפה" },
      { key: "event.remind", label: "כפתור התזכורת" },
      { key: "event.share", label: "כפתור השיתוף" },
      { key: "event.page", label: "הקישור לעמוד האירוע" },
      { key: "event.allEvents", label: "עמוד האירוע: כפתור לכל האירועים" },
      { key: "event.ended", label: "עמוד האירוע: אחרי שהתקיים" },
      { key: "share.title", label: "כותרת חלון השיתוף" },
      { key: "share.invite", label: "השורה שלפני כתובת האתר בשיתוף" },
      { key: "countdown.title", label: "כותרת הספירה לאחור", kind: "optional" },
      { key: "countdown.days", label: "ימים" },
      { key: "countdown.hours", label: "שעות" },
      { key: "countdown.minutes", label: "דקות" },
      { key: "countdown.seconds", label: "שניות" },
      { key: "countdown.now", label: "ההודעה בזמן האירוע" },
    ],
  },
  {
    title: "כותרות האזורים",
    fields: [
      { key: "events.label", label: "אירועים: תווית קטנה", kind: "optional" },
      { key: "events.title", label: "אירועים: כותרת" },
      { key: "events.subtitle", label: "אירועים: שורת הסבר", kind: "optional" },
      { key: "events.next", label: "אירועים: תווית על האירוע הקרוב" },
      { key: "events.details", label: "אירועים: קישור לפרטי האירוע הקרוב" },
      { key: "events.earlier", label: "אירועים: כפתור מפגשים קודמים" },
      { key: "events.soon", label: "אירועים: כשאין עוד אירוע מתוכנן" },
      { key: "about.label", label: "אודות: תווית קטנה", kind: "optional" },
      { key: "videos.label", label: "סרטונים: תווית קטנה", kind: "optional" },
      { key: "videos.title", label: "סרטונים: כותרת" },
      { key: "videos.subtitle", label: "סרטונים: שורת הסבר", kind: "optional" },
      { key: "videos.youtube", label: "סרטונים: הקישור ליוטיוב" },
      { key: "gallery.label", label: "תמונות: תווית קטנה", kind: "optional" },
      { key: "gallery.title", label: "תמונות: כותרת" },
      { key: "gallery.subtitle", label: "תמונות: שורת הסבר", kind: "optional" },
      { key: "gallery.more", label: "תמונות: כפתור עוד תמונות" },
      { key: "past.label", label: "אירועים שהיו: תווית קטנה", kind: "optional" },
      { key: "past.title", label: "אירועים שהיו: כותרת" },
      { key: "past.subtitle", label: "אירועים שהיו: שורת הסבר", kind: "optional" },
      { key: "past.more", label: "אירועים שהיו: כפתור הצגת הכול" },
      { key: "faq.label", label: "שאלות נפוצות: תווית קטנה", kind: "optional" },
      { key: "faq.title", label: "שאלות נפוצות: כותרת" },
    ],
  },
  {
    title: "אזור הפירגונים והטופס שלו",
    fields: [
      { key: "praise.label", label: "תווית קטנה", kind: "optional" },
      { key: "praise.title", label: "כותרת" },
      { key: "praise.open", label: "כפתור פתיחת הטופס" },
      { key: "praise.formTitle", label: "כותרת הטופס" },
      { key: "praise.name", label: "שדה השם" },
      { key: "praise.role", label: "שדה התיאור" },
      { key: "praise.rolePlaceholder", label: "דוגמה בשדה התיאור", kind: "optional" },
      { key: "praise.quote", label: "שדה הפירגון" },
      { key: "praise.quotePlaceholder", label: "דוגמה בשדה הפירגון", kind: "optional" },
      { key: "praise.send", label: "כפתור השליחה" },
      { key: "praise.cancel", label: "כפתור הביטול" },
      { key: "praise.footnote", label: "הערה מתחת לטופס", kind: "optional" },
      { key: "praise.thanksTitle", label: "אחרי שליחה: כותרת" },
      { key: "praise.thanksText", label: "אחרי שליחה: טקסט", kind: "optional" },
    ],
  },
  {
    title: "בקשות שירים",
    fields: [
      { key: "requests.label", label: "תווית קטנה", kind: "optional" },
      { key: "requests.title", label: "כותרת" },
      { key: "requests.subtitle", label: "שורת הסבר", kind: "optional" },
      { key: "requests.songPlaceholder", label: "דוגמה בשדה השיר" },
      { key: "requests.namePlaceholder", label: "דוגמה בשדה השם" },
      { key: "requests.send", label: "כפתור השליחה" },
      { key: "requests.done", label: "אחרי שליחה" },
      { key: "requests.again", label: "כפתור בקשה נוספת" },
      { key: "requests.popular", label: "ניגונים מוצעים (אחד בכל שורה)", kind: "lines" },
    ],
  },
  {
    title: "יצירת קשר",
    fields: [
      { key: "contact.label", label: "תווית קטנה", kind: "optional" },
      { key: "contact.title", label: "כותרת" },
      { key: "contact.subtitle", label: "שורת הסבר", kind: "optional" },
      { key: "contact.name", label: "שדה השם" },
      { key: "contact.phone", label: "שדה הטלפון" },
      { key: "contact.email", label: "שדה המייל" },
      { key: "contact.body", label: "שדה ההודעה" },
      { key: "contact.bodyPlaceholder", label: "דוגמה בשדה ההודעה", kind: "optional" },
      { key: "contact.send", label: "כפתור השליחה" },
      { key: "contact.doneTitle", label: "אחרי שליחה: כותרת" },
      { key: "contact.doneText", label: "אחרי שליחה: טקסט", kind: "optional" },
    ],
  },
  {
    title: "אני מגיע, הזמנה אישית, מד והצבעה",
    fields: [
      { key: "coming.button", label: "אני מגיע: הכפתור" },
      { key: "coming.count", label: "אני מגיע: המונה ({מספר} מוחלף במספר)" },
      { key: "coming.done", label: "אני מגיע: הכפתור אחרי לחיצה" },
      { key: "coming.cancel", label: "אני מגיע: קישור הביטול" },
      { key: "ticket.title", label: "הכרטיס: כותרת החלון" },
      { key: "ticket.stub", label: "הכרטיס: החלק שנתלש" },
      { key: "ticket.note", label: "הכרטיס: הערה", kind: "optional" },
      { key: "ticket.invite", label: "הכרטיס: כפתור הזמנת חבר" },
      { key: "invite.button", label: "הזמנה אישית: הכפתור" },
      { key: "invite.title", label: "הזמנה אישית: כותרת החלון" },
      { key: "invite.to", label: "הזמנה אישית: לאן מזמינים (אחרי 'משה מזמין אותך')" },
      { key: "invite.greeting", label: "הזמנה אישית: הכותרת אצל מי שקיבל" },
      { key: "invite.open", label: "הזמנה אישית: הכפתור אצל מי שקיבל" },
      { key: "meter.title", label: "המד: כותרת" },
      { key: "meter.left", label: "המד: כמה נשאר ({מספר} ו-{יעד} מוחלפים)" },
      { key: "meter.done", label: "המד: כשהגיעו ליעד" },
      { key: "meter.button", label: "המד: הכפתור" },
      { key: "vote.label", label: "הצבעה: תווית קטנה", kind: "optional" },
      { key: "vote.subtitle", label: "הצבעה: שורת הסבר", kind: "optional" },
      { key: "vote.done", label: "הצבעה: אחרי בחירה" },
    ],
  },
  {
    title: "הרשמה לעדכונים",
    fields: [
      { key: "subscribe.title", label: "כותרת" },
      { key: "subscribe.subtitle", label: "שורת הסבר", kind: "optional" },
      { key: "subscribe.name", label: "שדה השם" },
      { key: "subscribe.email", label: "שדה המייל" },
      { key: "subscribe.send", label: "כפתור ההרשמה" },
      { key: "subscribe.done", label: "אחרי הרשמה" },
      { key: "subscribe.footnote", label: "הערה בתחתית", kind: "optional" },
    ],
  },
  {
    title: "שם הלשונית בדפדפן והתיאור בגוגל",
    fields: [
      { key: "seo.title", label: "שם הלשונית בדפדפן (וכותרת בגוגל)" },
      { key: "seo.description", label: "התיאור שמופיע בגוגל ובשיתוף הקישור", kind: "long" },
    ],
  },
  {
    title: "עיצוב המייל שנשלח לנרשמים",
    fields: [
      { key: "email.tagline", label: "השורה מתחת ללוגו", kind: "optional" },
      { key: "email.accent", label: "צבע ההדגשה (קו, כפתורים)", kind: "color" },
      { key: "email.background", label: "צבע הרקע", kind: "color" },
      { key: "email.button", label: "כפתור המעבר לאתר", kind: "optional" },
      { key: "email.rsvpYes", label: "כפתור אישור הגעה: מגיע" },
      { key: "email.rsvpNo", label: "כפתור אישור הגעה: לא מגיע" },
      { key: "email.footer", label: "שורת החתימה בתחתית", kind: "optional" },
      { key: "email.unsubscribe", label: "המשפט לפני קישור ההסרה" },
      { key: "email.unsubscribeLink", label: "קישור ההסרה" },
    ],
  },
  {
    title: "תחתית האתר",
    fields: [
      { key: "footer.copyright", label: "שורת הזכויות (אחרי © והשנה)" },
      { key: "footer.accessibility", label: "קישור הנגישות" },
      { key: "footer.privacy", label: "קישור הפרטיות" },
      { key: "footer.credit", label: "שורת הקרדיט", kind: "optional" },
      { key: "footer.admin", label: "קישור הניהול" },
    ],
  },
  {
    title: "עמודי אישור הגעה והסרה",
    fields: [
      { key: "rsvp.prompt", label: "אישור הגעה: השאלה" },
      { key: "rsvp.yes", label: "כפתור: מגיע" },
      { key: "rsvp.no", label: "כפתור: לא מגיע" },
      { key: "rsvp.saved", label: "אחרי תשובה" },
      { key: "unsubscribe.prompt", label: "הסרה: השאלה" },
      { key: "unsubscribe.button", label: "הסרה: הכפתור" },
      { key: "unsubscribe.done", label: "הסרה: אחרי ההסרה", kind: "long" },
      { key: "page.back", label: "קישור החזרה לאתר" },
    ],
  },
  {
    title: "עמוד מדיניות הפרטיות",
    fields: [
      { key: "privacy.title", label: "כותרת העמוד" },
      { key: "privacy.intro", label: "פתיחה", kind: "long" },
      { key: "privacy.title1", label: "כותרת חלק 1", kind: "optional" },
      { key: "privacy.items1", label: "סעיפי חלק 1 (אחד בכל שורה)", kind: "lines" },
      { key: "privacy.title2", label: "כותרת חלק 2", kind: "optional" },
      { key: "privacy.items2", label: "סעיפי חלק 2", kind: "lines" },
      { key: "privacy.title3", label: "כותרת חלק 3", kind: "optional" },
      { key: "privacy.items3", label: "סעיפי חלק 3", kind: "lines" },
      { key: "privacy.title4", label: "כותרת חלק 4", kind: "optional" },
      { key: "privacy.items4", label: "סעיפי חלק 4", kind: "lines" },
      { key: "privacy.title5", label: "כותרת חלק 5", kind: "optional" },
      { key: "privacy.items5", label: "סעיפי חלק 5", kind: "lines" },
      { key: "privacy.updated", label: "שורת העדכון", kind: "optional" },
    ],
  },
  {
    title: "עמוד הצהרת הנגישות",
    fields: [
      { key: "access.title", label: "כותרת העמוד" },
      { key: "access.intro", label: "פתיחה", kind: "long" },
      { key: "access.doneTitle", label: "כותרת ההתאמות" },
      { key: "access.done", label: "ההתאמות (אחת בכל שורה)", kind: "lines" },
      { key: "access.limitsTitle", label: "כותרת המגבלות", kind: "optional" },
      { key: "access.limits", label: "המגבלות", kind: "optional" },
      { key: "access.contactTitle", label: "כותרת הפנייה" },
      { key: "access.contact", label: "טקסט הפנייה", kind: "long" },
      { key: "access.coordinator", label: "שם רכז הנגישות", kind: "optional" },
      { key: "access.phone", label: "טלפון הרכז", kind: "optional" },
      { key: "access.email", label: "מייל הרכז", kind: "optional" },
      { key: "access.formLink", label: "הקישור לטופס יצירת הקשר" },
      { key: "access.updated", label: "שורת העדכון", kind: "optional" },
    ],
  },
];

export interface EmailStyle {
  tagline: string;
  footer: string;
  button: string;
  rsvpYes: string;
  rsvpNo: string;
  unsubscribe: string;
  unsubscribeLink: string;
  accent: string;
  background: string;
}

// What the update emails look like, taken from the design texts.
export function emailStyle(texts: Texts): EmailStyle {
  return {
    tagline: texts["email.tagline"],
    footer: texts["email.footer"],
    button: texts["email.button"],
    rsvpYes: texts["email.rsvpYes"],
    rsvpNo: texts["email.rsvpNo"],
    unsubscribe: texts["email.unsubscribe"],
    unsubscribeLink: texts["email.unsubscribeLink"],
    accent: texts["email.accent"],
    background: texts["email.background"],
  };
}

export type SectionId =
  | "project"
  | "next"
  | "events"
  | "about"
  | "videos"
  | "gallery"
  | "past"
  | "testimonials"
  | "requests"
  | "contact"
  | "subscribe"
  | "faq"
  | "meter"
  | "vote";

// The order of the home page until another one is saved in the admin area.
// Signing up for updates comes right after the event: it is what matters most.
export const SECTIONS: Array<{ id: SectionId; label: string; anchor: string }> = [
  { id: "project", label: "הסבר על הפרויקט", anchor: "#project" },
  { id: "next", label: "ראש הדף והאירוע הקרוב", anchor: "#top" },
  { id: "subscribe", label: "הרשמה לעדכונים", anchor: "#subscribe" },
  { id: "meter", label: "מד 'חבר מביא חבר'", anchor: "#meter" },
  { id: "events", label: "האירועים: מה היה ומה יהיה", anchor: "#events" },
  { id: "vote", label: "הצבעה על ניגון", anchor: "#vote" },
  { id: "about", label: "אודות", anchor: "#about" },
  { id: "videos", label: "סרטונים", anchor: "#videos" },
  { id: "gallery", label: "תמונות מאירועים", anchor: "#gallery" },
  { id: "past", label: "אירועים שהיו (כלולים בתוך 'האירועים')", anchor: "#past" },
  { id: "testimonials", label: "פירגונים", anchor: "#testimonials" },
  { id: "requests", label: "בקשות שירים", anchor: "#requests" },
  { id: "contact", label: "יצירת קשר", anchor: "#contact" },
  { id: "faq", label: "שאלות נפוצות", anchor: "#faq" },
];

export type ShowKey =
  | "themeToggle"
  | "countdown"
  | "waze"
  | "map"
  | "remind"
  | "share"
  | "heroNotes"
  | "footerBadge"
  | "lights"
  | "energy"
  | "strings";

export const SHOW_OPTIONS: Array<{ key: ShowKey; label: string }> = [
  { key: "themeToggle", label: "כפתור מצב כהה / בהיר" },
  { key: "countdown", label: "ספירה לאחור באירוע הקרוב" },
  { key: "waze", label: "כפתור ניווט בוויז" },
  { key: "map", label: "כפתור הצגה במפה" },
  { key: "remind", label: "כפתור תזכורת" },
  { key: "share", label: "כפתור שיתוף" },
  { key: "heroNotes", label: "תווים מרחפים בראש הדף" },
  { key: "footerBadge", label: "הלוגו הגדול בתחתית" },
  { key: "lights", label: "אנימציה: האורות נדלקים בביקור הראשון" },
  { key: "energy", label: "אנימציה: הבמה מתעוררת ככל שהאירוע מתקרב" },
  { key: "strings", label: "אנימציה: קו המפגשים רוטט כמו מיתר" },
];

const SHOW_ALL: Record<ShowKey, boolean> = {
  themeToggle: true,
  countdown: true,
  waze: true,
  map: true,
  remind: true,
  share: true,
  heroNotes: true,
  footerBadge: true,
  lights: true,
  energy: true,
  strings: true,
};

const SAFE_TARGET = /^(#|\/(?!\/)|https?:\/\/|mailto:|tel:)/u;

const linkSchema = z.object({
  id: z.string().min(1).max(60),
  label: z
    .string()
    .trim()
    .min(1, { message: "לכל כפתור צריך טקסט" })
    .max(60, { message: "הטקסט של הכפתור ארוך מדי" }),
  target: z.string().trim().max(300).regex(SAFE_TARGET, {
    message: "כתובת של כפתור צריכה להתחיל ב-# או / או https:// או tel: או mailto:",
  }),
  hidden: z.boolean(),
});

export type SiteLink = z.infer<typeof linkSchema>;

// A picture kept inside the settings themselves; empty means the original file.
const imageSchema = z
  .string()
  .max(300_000, { message: "התמונה גדולה מדי" })
  .regex(/^(data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+)?$/u, {
    message: "קובץ התמונה לא תקין",
  });

export const designSchema = z.object({
  texts: z
    .record(z.string(), z.string().max(3000, { message: "אחד הטקסטים ארוך מדי" }))
    .default({}),
  sections: z
    .array(z.object({ id: z.string().max(30), hidden: z.boolean() }))
    .max(20)
    .default([]),
  nav: z.array(linkSchema).max(10, { message: "אפשר עד 10 קישורים בתפריט" }).optional(),
  headerButton: linkSchema.optional(),
  footer: z.array(linkSchema).max(6, { message: "אפשר עד 6 כפתורים בתחתית" }).optional(),
  show: z.record(z.string(), z.boolean()).default({}),
  logo: imageSchema.default(""),
  badge: imageSchema.default(""),
});

export type StoredDesign = z.infer<typeof designSchema>;

export interface Design {
  texts: Texts;
  sections: Array<{ id: SectionId; hidden: boolean }>;
  nav: Array<SiteLink>;
  headerButton: SiteLink;
  footer: Array<SiteLink>;
  show: Record<ShowKey, boolean>;
  logo: string;
  badge: string;
}

// The order, menu and wording for a site built around one regular meeting: the explanation first,
// then the next meeting and the sequence, and nothing about concerts or song requests.
const MEETINGS_ORDER: Array<SectionId> = [
  "project",
  "next",
  "events",
  "subscribe",
  "meter",
  "vote",
  "about",
  "gallery",
  "faq",
  "contact",
  "videos",
  "testimonials",
  "requests",
  "past",
];
const MEETINGS_OFF = new Set<SectionId>(["testimonials", "requests", "past"]);

export function forMeetings(design: Design): Design {
  const sections = MEETINGS_ORDER.map((id) => ({ id, hidden: MEETINGS_OFF.has(id) }));
  // A section the site gained later that the list above does not know keeps its place at the end.
  for (const item of design.sections) {
    if (!sections.some((other) => other.id === item.id)) {
      sections.push(item);
    }
  }
  return {
    ...design,
    sections,
    nav: [
      { id: "nav-project", label: "על הפרויקט", target: "#project", hidden: false },
      { id: "nav-events", label: "המפגשים", target: "#events", hidden: false },
      { id: "nav-gallery", label: "תמונות", target: "#gallery", hidden: false },
      { id: "nav-contact", label: "צור קשר", target: "#contact", hidden: false },
    ],
    headerButton: {
      id: "header-button",
      label: "עדכנו אותי על המפגש הבא",
      target: "#subscribe",
      hidden: false,
    },
    texts: {
      ...design.texts,
      "hero.badge": "מפגש קבוע",
      "hero.fallbackKicker": "המפגש הקרוב",
      "event.share": "הביאו חבר",
      "event.remind": "עדכנו אותי",
    },
  };
}

const DEFAULT_NAV: Array<SiteLink> = [
  { id: "nav-events", label: "אירועים", target: "#events", hidden: false },
  { id: "nav-videos", label: "תיעודים", target: "#videos", hidden: false },
  { id: "nav-praise", label: "פירגונים", target: "#testimonials", hidden: false },
  { id: "nav-contact", label: "צור קשר", target: "#contact", hidden: false },
];

const DEFAULT_HEADER_BUTTON: SiteLink = {
  id: "header-button",
  label: "רוצה לקבל הודעה שיש אירוע חדש?",
  target: "#subscribe",
  hidden: false,
};

const DEFAULT_FOOTER: Array<SiteLink> = [
  { id: "footer-message", label: "שליחת הודעה", target: "#contact", hidden: false },
  {
    id: "footer-youtube",
    label: "יוטיוב",
    target: "https://www.youtube.com/channel/UCLgr-bi3sBu3OcxhSKxqF1A",
    hidden: false,
  },
];

const FIELDS: Array<TextField> = TEXT_GROUPS.flatMap((group) => group.fields);

function resolveTexts(stored: Readonly<Record<string, string>>): Texts {
  const texts: Texts = { ...TEXT_DEFAULTS };
  for (const field of FIELDS) {
    const value = stored[field.key];
    const goodColor = field.kind !== "color" || /^#[0-9a-fA-F]{6}$/u.test(value?.trim() ?? "");
    if (
      value !== undefined &&
      goodColor &&
      (value.trim().length > 0 || field.kind === "optional")
    ) {
      texts[field.key] = value.trim();
    }
  }
  return texts;
}

function resolveSections(stored: StoredDesign["sections"]): Design["sections"] {
  const result: Design["sections"] = [];
  for (const item of stored) {
    const known = SECTIONS.find((section) => section.id === item.id);
    if (known !== undefined && !result.some((other) => other.id === known.id)) {
      result.push({ id: known.id, hidden: item.hidden });
    }
  }
  // A section added to the site later goes in its usual place, after the one before it.
  SECTIONS.forEach((section, index) => {
    if (result.some((other) => other.id === section.id)) {
      return;
    }
    // Where the nearest section that usually comes before it now stands.
    const before = SECTIONS.slice(0, index).flatMap((other) => {
      const at = result.findIndex((item) => item.id === other.id);
      return at >= 0 ? [at] : [];
    });
    result.splice((before.at(-1) ?? -1) + 1, 0, {
      id: section.id,
      hidden: false,
    });
  });
  return result;
}

// The full design the pages are drawn from: whatever was saved, over the original.
export function resolveDesign(stored: StoredDesign): Design {
  const show: Record<ShowKey, boolean> = { ...SHOW_ALL };
  for (const option of SHOW_OPTIONS) {
    show[option.key] = stored.show[option.key] ?? true;
  }
  return {
    texts: resolveTexts(stored.texts),
    sections: resolveSections(stored.sections),
    nav: stored.nav ?? DEFAULT_NAV,
    headerButton: stored.headerButton ?? DEFAULT_HEADER_BUTTON,
    footer: stored.footer ?? DEFAULT_FOOTER,
    show,
    logo: stored.logo,
    badge: stored.badge,
  };
}

export const DEFAULT_DESIGN: Design = resolveDesign(designSchema.parse({}));

export function parseDesign(value: string | null): Design {
  if (value === null) {
    return DEFAULT_DESIGN;
  }
  try {
    const parsed = designSchema.safeParse(JSON.parse(value));
    return parsed.success ? resolveDesign(parsed.data) : DEFAULT_DESIGN;
  } catch {
    return DEFAULT_DESIGN;
  }
}

// Only the texts that differ from the original are stored.
export type ChangedTexts = Partial<Texts>;

export function changedTexts(texts: Readonly<Record<string, string>>): ChangedTexts {
  return Object.fromEntries(
    FIELDS.flatMap((field) => {
      const value = texts[field.key];
      return value === undefined || value === TEXT_DEFAULTS[field.key] ? [] : [[field.key, value]];
    }),
  );
}

export function withName(text: string, name: string): string {
  return text.split("{שם}").join(name);
}

export function lines(text: string): Array<string> {
  return [...new Set(text.split("\n").map((line) => line.trim()))].filter(
    (line) => line.length > 0,
  );
}

// The same menu on a page other than the home page: links to its sections lead back there.
// Signing up stays, because that box is on the event page too.
export function fromOtherPage(links: Array<SiteLink>): Array<SiteLink> {
  return links.map((link) => {
    if (!link.target.startsWith("#") || link.target === "#subscribe") {
      return link;
    }
    return { ...link, target: link.target === "#top" ? "/" : `/${link.target}` };
  });
}

// A link inside the page that points at a section which is switched off is left out.
// "absent" names sections that are on but have nothing to show right now (say, no
// further events): a link to the event list then goes to the event at the top instead.
export function visibleLinks(
  design: Design,
  links: Array<SiteLink>,
  absent: ReadonlyArray<SectionId> = [],
): Array<SiteLink> {
  const anchorOf = (id: SectionId): string | undefined =>
    SECTIONS.find((section) => section.id === id)?.anchor;
  const off = new Set(
    design.sections.filter((item) => item.hidden).map((item) => anchorOf(item.id)),
  );
  const empty = new Set(absent.map((id) => anchorOf(id)));
  return links.flatMap((link) => {
    if (link.hidden || off.has(link.target)) {
      return [];
    }
    if (!empty.has(link.target)) {
      return [link];
    }
    const topShown = !empty.has("#top") && !off.has("#top");
    return link.target === "#events" && topShown ? [{ ...link, target: "#top" }] : [];
  });
}
