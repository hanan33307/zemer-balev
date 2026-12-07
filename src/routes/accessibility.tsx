import { createFileRoute } from "@tanstack/react-router";
import type { ReactElement } from "react";

import { useTexts } from "@/components/site/design-context";
import { lines, withName } from "@/lib/design";
import { SITE } from "@/lib/site";

export const Route = createFileRoute("/accessibility")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: `הצהרת נגישות · ${SITE.name}` },
      {
        name: "description",
        content: `הצהרת הנגישות ודרכי פנייה בנושאי נגישות באתר ${SITE.name}.`,
      },
      { property: "og:title", content: `הצהרת נגישות · ${SITE.name}` },
      {
        property: "og:description",
        content: `הצהרת הנגישות ודרכי פנייה בנושאי נגישות באתר ${SITE.name}.`,
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AccessibilityStatement,
});

function AccessibilityStatement(): ReactElement {
  const t = useTexts();
  // Israeli regulations require a named contact for accessibility.
  const coordinator = t["access.coordinator"];
  const phone = t["access.phone"];
  const email = t["access.email"];
  return (
    <main id="main-content" className="mx-auto max-w-2xl px-4 py-10 leading-relaxed">
      <h1 className="font-display text-3xl font-extrabold">{t["access.title"]}</h1>
      <p className="mt-4 whitespace-pre-line">{withName(t["access.intro"], t["brand.name"])}</p>

      <h2 className="mt-8 font-display text-xl font-bold">{t["access.doneTitle"]}</h2>
      <ul className="mt-3 list-disc space-y-2 pr-5">
        {lines(t["access.done"]).map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      {t["access.limits"] !== "" && (
        <>
          <h2 className="mt-8 font-display text-xl font-bold">{t["access.limitsTitle"]}</h2>
          <p className="mt-3 whitespace-pre-line">{t["access.limits"]}</p>
        </>
      )}

      <h2 className="mt-8 font-display text-xl font-bold">{t["access.contactTitle"]}</h2>
      <p className="mt-3 whitespace-pre-line">{t["access.contact"]}</p>
      <ul className="mt-3 space-y-1">
        {coordinator !== "" && <li>{`רכז הנגישות: ${coordinator}`}</li>}
        {phone !== "" && (
          <li>
            טלפון:{" "}
            <a dir="ltr" href={`tel:${phone}`} className="underline">
              {phone}
            </a>
          </li>
        )}
        {email !== "" && (
          <li>
            מייל:{" "}
            <a dir="ltr" href={`mailto:${email}`} className="underline">
              {email}
            </a>
          </li>
        )}
      </ul>
      <p className="mt-3">
        <a href="/#contact" className="text-primary underline">
          {t["access.formLink"]}
        </a>
      </p>

      <p className="mt-8 text-sm text-muted-foreground">{t["access.updated"]}</p>
      <a href="/" className="mt-4 inline-block text-primary underline">
        {t["page.back"]}
      </a>
    </main>
  );
}
