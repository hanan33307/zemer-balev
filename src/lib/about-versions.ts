import { z } from "zod";

import { aboutSchema } from "@/lib/about";
import type { AboutContent } from "@/lib/about";

const versionSchema = z.object({
  id: z.string().min(1).max(60),
  name: z
    .string()
    .trim()
    .min(1, { message: "נא לתת שם לכל נוסח" })
    .max(40, { message: "שם הנוסח ארוך מדי" }),
  content: aboutSchema,
});

// Several wordings of "about", of which one is on the site.
export const aboutLibrarySchema = z
  .object({
    activeId: z.string().min(1),
    versions: z.array(versionSchema).min(1).max(8, { message: "אפשר לשמור עד 8 נוסחים" }),
  })
  .refine((library) => library.versions.some((version) => version.id === library.activeId), {
    message: "צריך לבחור נוסח שיוצג באתר",
  });

export type AboutLibrary = z.infer<typeof aboutLibrarySchema>;
export type AboutVersion = AboutLibrary["versions"][number];

export function singleVersion(content: AboutContent): AboutLibrary {
  return { activeId: "main", versions: [{ id: "main", name: "נוסח 1", content }] };
}

export function activeContent(library: AboutLibrary): AboutContent | undefined {
  return library.versions.find((version) => version.id === library.activeId)?.content;
}

// The stored wordings, with the one marked as shown always matching what the site really shows.
export function libraryFor(stored: string | null, live: AboutContent): AboutLibrary {
  if (stored === null) {
    return singleVersion(live);
  }
  try {
    const parsed = aboutLibrarySchema.safeParse(JSON.parse(stored));
    if (!parsed.success) {
      return singleVersion(live);
    }
    const library = parsed.data;
    for (const version of library.versions) {
      if (version.id === library.activeId) {
        version.content = live;
      }
    }
    return library;
  } catch {
    return singleVersion(live);
  }
}
