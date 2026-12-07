import { createFileRoute } from "@tanstack/react-router";

import { PHOTO_PREFIX, pictureBytes } from "@/lib/gallery";

// One gallery picture, as a plain image file. A picture never changes once uploaded
// (a new upload gets a new name), so browsers may keep it for a long time.
export const Route = createFileRoute("/photo/$id")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      GET: async ({ params }): Promise<Response> => {
        const missing = new Response("Not found", {
          status: 404,
          headers: { "Cache-Control": "no-store" },
        });
        if (!/^[a-z0-9]{6,40}$/u.test(params.id)) {
          return missing;
        }
        try {
          const { appDb } = await import("@/lib/db.server");
          const { data, error } = await appDb()
            .from("site_settings")
            .select("value")
            .eq("key", `${PHOTO_PREFIX}${params.id}`)
            .maybeSingle();
          const picture = error === null && data !== null ? pictureBytes(data.value) : null;
          if (picture === null) {
            return missing;
          }
          return new Response(picture.bytes, {
            headers: {
              "Content-Type": picture.type,
              "Cache-Control": "public, max-age=31536000, immutable",
            },
          });
        } catch {
          return missing;
        }
      },
    },
  },
});
