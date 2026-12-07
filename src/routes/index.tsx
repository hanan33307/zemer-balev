import { createFileRoute } from "@tanstack/react-router";

import type { ReactElement } from "react";

import { HomePage } from "@/components/site/home-page";
import { loadDesign, loadPublicData } from "@/lib/api";
import { DEFAULT_DESIGN } from "@/lib/design";
import { SITE } from "@/lib/site";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  loader: async () => {
    const [data, design] = await Promise.all([loadPublicData(), loadDesign()]);
    return { data, design };
  },
  head: ({ loaderData }) => {
    const texts = (loaderData?.design ?? DEFAULT_DESIGN).texts;
    return {
      meta: [
        { title: texts["seo.title"] },
        { name: "description", content: texts["seo.description"] },
        { property: "og:title", content: texts["seo.title"] },
        { property: "og:description", content: texts["seo.description"] },
        { property: "og:type", content: "website" },
        { property: "og:image", content: `${SITE.url}/brand-partial.png` },
        { name: "twitter:image", content: `${SITE.url}/brand-partial.png` },
        { property: "og:url", content: SITE.url },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: Index,
});

function Index(): ReactElement {
  return <HomePage data={Route.useLoaderData().data} />;
}
