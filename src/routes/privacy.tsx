import { createFileRoute } from "@tanstack/react-router";
import type { ReactElement } from "react";

import { useTexts } from "@/components/site/design-context";
import { lines, withName } from "@/lib/design";
import type { TextKey } from "@/lib/design";
import { SITE } from "@/lib/site";

export const Route = createFileRoute("/privacy")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: `מדיניות פרטיות · ${SITE.name}` },
      { name: "description", content: `מדיניות הפרטיות ושמירת המידע באתר ${SITE.name}.` },
      { property: "og:title", content: `מדיניות פרטיות · ${SITE.name}` },
      { property: "og:description", content: `מדיניות הפרטיות ושמירת המידע באתר ${SITE.name}.` },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PrivacyPolicy,
});

const PARTS = [
  { id: "collected", title: "privacy.title1", items: "privacy.items1" },
  { id: "use", title: "privacy.title2", items: "privacy.items2" },
  { id: "services", title: "privacy.title3", items: "privacy.items3" },
  { id: "device", title: "privacy.title4", items: "privacy.items4" },
  { id: "rights", title: "privacy.title5", items: "privacy.items5" },
] satisfies Array<{ id: string; title: TextKey; items: TextKey }>;

function PrivacyPolicy(): ReactElement {
  const t = useTexts();
  return (
    <main id="main-content" className="mx-auto max-w-2xl px-4 py-10 leading-relaxed">
      <h1 className="font-display text-3xl font-extrabold">{t["privacy.title"]}</h1>
      <p className="mt-4">{withName(t["privacy.intro"], t["brand.name"])}</p>

      {PARTS.map((part) => (
        <section key={part.id}>
          {t[part.title] !== "" && (
            <h2 className="mt-8 font-display text-xl font-bold">{t[part.title]}</h2>
          )}
          <ul className="mt-3 list-disc space-y-2 pr-5">
            {lines(t[part.items]).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ))}

      <p className="mt-8 text-sm text-muted-foreground">{t["privacy.updated"]}</p>
      <a href="/" className="mt-4 inline-block text-primary underline">
        {t["page.back"]}
      </a>
    </main>
  );
}
