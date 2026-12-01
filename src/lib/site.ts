export const SITE = {
  name: "זמר בלב",
  tagline: "זיצים וערבי שירה",
  blurb: "ערב של ניגונים, נשמה ושירה בציבור — אצלכם בשכונה, אצלכם בלב.",
  infoLine: "03-555-1234",
  whatsapp: "972500000000",
  email: "",
} as const;

export function telHref(phone: string): string {
  return `tel:${phone.replaceAll(/[^0-9+]/gu, "")}`;
}

export function whatsappHref(text: string): string {
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
}
