import { z } from "zod";

// Photos from past events. The list (order, captions, which are shown) is one settings
// row; every picture is a row of its own, so the list stays quick to load.
export const PHOTO_PREFIX = "photo:";
export const GALLERY_KEY = "gallery";

const PHOTO_ID = /^[a-z0-9]{6,40}$/u;

export const photoSchema = z.object({
  id: z.string().regex(PHOTO_ID),
  caption: z.string().trim().max(200, { message: "הכיתוב ארוך מדי (עד 200 תווים)" }),
  hidden: z.boolean(),
});

export type Photo = z.infer<typeof photoSchema>;

export const gallerySchema = z.object({
  photos: z.array(photoSchema).max(300, { message: "אפשר עד 300 תמונות" }),
});

export const photoUploadSchema = z.object({
  id: z.string().regex(PHOTO_ID),
  caption: z.string().trim().max(200, { message: "הכיתוב ארוך מדי (עד 200 תווים)" }),
  picture: z
    .string()
    .max(1_000_000, { message: "התמונה גדולה מדי" })
    .regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/u, {
      message: "קובץ התמונה לא תקין",
    }),
});

export function parseGallery(value: string | null): Array<Photo> {
  if (value === null) {
    return [];
  }
  try {
    const parsed = gallerySchema.safeParse(JSON.parse(value));
    return parsed.success ? parsed.data.photos : [];
  } catch {
    return [];
  }
}

export function photoUrl(id: string): string {
  return `/photo/${id}`;
}

// A new name for an uploaded picture: letters and digits only, never reused.
export function newPhotoId(): string {
  const random = Math.random().toString(36).slice(2, 10);
  return `${Date.now().toString(36)}${random}`.replaceAll(/[^a-z0-9]/gu, "");
}

// The bytes and type inside a stored "data:" picture.
export function pictureBytes(
  picture: string,
): { type: string; bytes: Uint8Array<ArrayBuffer> } | null {
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/u.exec(picture);
  if (match === null) {
    return null;
  }
  const [, type = "image/jpeg", data = ""] = match;
  const text = atob(data);
  const bytes = new Uint8Array(new ArrayBuffer(text.length));
  for (let index = 0; index < text.length; index += 1) {
    bytes[index] = text.codePointAt(index) ?? 0;
  }
  return { type, bytes };
}
