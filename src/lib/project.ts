import { z } from "zod";

import { photoUploadSchema } from "@/lib/gallery";

// The block at the top of the home page that explains the project. It is a single settings row;
// its picture (if any) is stored like a gallery photo and served from /photo/<id>.
export const PROJECT_KEY = "project";

const SAFE_TARGET = /^(#|\/(?!\/)|https?:\/\/|mailto:|tel:)/u;

export const MAX_STEPS = 5;

export const projectSchema = z.object({
  on: z.boolean(),
  title: z.string().trim().max(100, { message: "הכותרת ארוכה מדי (עד 100 תווים)" }),
  text: z.string().trim().max(1200, { message: "הטקסט ארוך מדי (עד 1200 תווים)" }),
  // Short lines shown as numbered steps under the text, e.g. how the evening works.
  steps: z
    .array(z.string().trim().max(120, { message: "שורה ארוכה מדי (עד 120 תווים)" }))
    .max(MAX_STEPS),
  buttonLabel: z.string().trim().max(40, { message: "נוסח הכפתור ארוך מדי" }),
  buttonUrl: z
    .string()
    .trim()
    .max(300)
    .refine((value) => value.length === 0 || SAFE_TARGET.test(value), {
      message: "כתובת הכפתור צריכה להתחיל ב-https:// או # או / או tel: או mailto:",
    }),
  image: z.string().regex(/^[a-z0-9]{0,40}$/u),
});

export type Project = z.infer<typeof projectSchema>;

export const DEFAULT_PROJECT: Project = {
  on: false,
  title: "",
  text: "",
  steps: [],
  buttonLabel: "",
  buttonUrl: "",
  image: "",
};

// What the admin sends: the picture travels with the save, and the stored one can be kept.
export const projectInputSchema = projectSchema
  .omit({ image: true })
  .extend({
    keepImage: z.boolean(),
    picture: z.union([z.literal(""), photoUploadSchema.shape.picture]),
  })
  .refine((value) => !value.on || value.title.length > 0 || value.text.length > 0, {
    message: "כדי להציג את ההסבר צריך לכתוב כותרת או טקסט",
  })
  .refine((value) => value.buttonLabel.length === 0 || value.buttonUrl.length > 0, {
    message: "לכפתור צריך גם כתובת",
  });

export function parseProject(value: string | null): Project {
  if (value === null) {
    return DEFAULT_PROJECT;
  }
  try {
    const parsed = projectSchema.safeParse(JSON.parse(value));
    return parsed.success ? parsed.data : DEFAULT_PROJECT;
  } catch {
    return DEFAULT_PROJECT;
  }
}

// The block for visitors: switched on and with something to say.
export function shownProject(project: Project): Project | null {
  const empty = project.title.length === 0 && project.text.length === 0;
  return project.on && !empty
    ? { ...project, steps: project.steps.filter((step) => step.length > 0) }
    : null;
}
