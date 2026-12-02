import { z } from "zod";

import { SITE } from "@/lib/site";

export const aboutSchema = z.object({
  title: z.string().trim().min(1, { message: "נא למלא כותרת" }).max(120, { message: "הכותרת ארוכה מדי" }),
  text: z.string().trim().min(1, { message: "נא למלא טקסט" }).max(1500, { message: "הטקסט ארוך מדי" }),
  note: z.string().trim().max(600, { message: "השורה ארוכה מדי" }),
  quote: z.string().trim().max(600, { message: "הציטוט ארוך מדי" }),
  signature: z.string().trim().max(80, { message: "החתימה ארוכה מדי" }),
});

export type AboutContent = z.infer<typeof aboutSchema>;

export const DEFAULT_ABOUT: AboutContent = {
  title: `על ${SITE.name}`,
  text: SITE.blurb,
  note: SITE.promise,
  quote: SITE.nameStory,
  signature: SITE.shortName,
};
