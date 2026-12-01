export const SITE = {
  name: "אירועי השם הפקות",
  shortName: "השם הפקות",
  tagline: "שאמונה פוגשת מוזיקה...",
  blurb:
    "בית להפקות מוזיקה חיה שמחברות בין שמחה, רגש וקדושה. בכל אירוע אנחנו באים להוסיף אור, לחבר אנשים דרך הניגון, ולייצר חוויה שנשארת בלב.",
  nameStory:
    "בחרנו בשם “השם הפקות” מתוך הכרת הטוב לבורא עולם, ומתוך אמונה שכל כישרון וכל צליל הם מתנה מלמעלה.",
  promise: "הקפדה על איכות, רגישות לאווירה ולציבור, והתאמה אישית לכל קהל.",
  infoLine: "03-555-1234",
  whatsapp: "972500000000",
  email: "",
} as const;

export const EVENT_KINDS = [
  "חופה",
  "ערב שירה / זיץ",
  "תפילת חג",
  "אירוע קהילתי",
  "שמחה פרטית",
  "משהו אחר",
] as const;

export function telHref(phone: string): string {
  return `tel:${phone.replaceAll(/[^0-9+]/gu, "")}`;
}

export function whatsappHref(text: string): string {
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
}
