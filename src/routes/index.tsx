import { createFileRoute } from "@tanstack/react-router";

import type { ReactElement } from "react";

import { HomePage } from "@/components/site/home-page";
import { loadPublicData } from "@/lib/api";
import { SITE } from "@/lib/site";

const TITLE = `${SITE.name} — ${SITE.tagline}`;
const DESC =
  "בואו לשיר איתנו! ערבים של שירה, ניגונים ושמחה, שבהם אמונה פוגשת מוזיקה. כל התאריכים והעדכונים כאן.";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  loader: () => loadPublicData(),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:image", content: `${SITE.url}/brand-partial.png` },
      { property: "og:url", content: SITE.url },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index(): ReactElement {
  return <HomePage data={Route.useLoaderData()} />;
}
