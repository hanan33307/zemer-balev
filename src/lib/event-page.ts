import { z } from "zod";

import { photoUploadSchema } from "@/lib/gallery";
import { SITE } from "@/lib/site";

// Each event has a page of its own. Its extras are settings rows named after the event:
// the picture shown when the link is sent, and the "important update" notice.
export const EVENT_IMAGE_PREFIX = "eventimg:";
export const NOTICE_PREFIX = "notice:";

export const DEFAULT_NOTICE =
  "עדכון חשוב: חל שינוי בפרטי האירוע. אנא שימו לב למיקום ולשעה המעודכנים.";

export const eventPictureSchema = z.object({
  id: z.uuid(),
  picture: photoUploadSchema.shape.picture,
});

// The built-in example events have no page; only events saved in the admin do.
export function isEventId(id: string): boolean {
  return z.uuid().safeParse(id).success;
}

export function eventPath(id: string): string {
  return `/event/${id}`;
}

export function eventLink(id: string): string {
  return isEventId(id) ? `${SITE.url}${eventPath(id)}` : SITE.url;
}
