import { createFileRoute } from "@tanstack/react-router";

import { EVENT_IMAGE_PREFIX, isEventId } from "@/lib/event-page";
import { pictureBytes } from "@/lib/gallery";

// The invitation picture of one event, shown when its link is sent to someone.
export const Route = createFileRoute("/event-image/$id")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      GET: async ({ params }): Promise<Response> => {
        // An event without a picture of its own gets the logo.
        const fallback = new Response(null, {
          status: 302,
          headers: { Location: "/brand-partial.png", "Cache-Control": "no-store" },
        });
        if (!isEventId(params.id)) {
          return fallback;
        }
        try {
          const { appDb } = await import("@/lib/db.server");
          const db = appDb();
          // A hidden event gives nothing away, not even its picture.
          const event = await db
            .from("site_events")
            .select("id")
            .eq("id", params.id)
            .eq("published", true)
            .maybeSingle();
          if (event.error !== null || event.data === null) {
            return fallback;
          }
          const { data, error } = await db
            .from("site_settings")
            .select("value")
            .eq("key", `${EVENT_IMAGE_PREFIX}${params.id}`)
            .maybeSingle();
          const picture = error === null && data !== null ? pictureBytes(data.value) : null;
          if (picture === null) {
            return fallback;
          }
          return new Response(picture.bytes, {
            headers: { "Content-Type": picture.type, "Cache-Control": "public, max-age=600" },
          });
        } catch {
          return fallback;
        }
      },
    },
  },
});
