import { createFileRoute } from "@tanstack/react-router";
import type { ReactElement } from "react";

import { Experience } from "@/components/site/experience";
import { Faq } from "@/components/site/faq";
import { Hero } from "@/components/site/hero";
import { InfoLine } from "@/components/site/info-line";
import { Listen } from "@/components/site/listen";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { SongRequest } from "@/components/site/song-request";
import { Subscribe } from "@/components/site/subscribe";
import { Upcoming } from "@/components/site/upcoming";
import { EVENTS, upcoming } from "@/lib/events";
import { SITE } from "@/lib/site";

const TITLE = `${SITE.name} — ${SITE.tagline}`;
const DESC = "ערבי ניגונים ושירה חסידית: תאריכים, מקומות, מחירים וקו מידע טלפוני.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index(): ReactElement {
  const events = upcoming(EVENTS, new Date());
  const [next, ...rest] = events;

  return (
    <div>
      <SiteHeader />
      <main className="mx-auto grid max-w-5xl gap-14 px-4 py-6 sm:gap-20 sm:py-10">
        {next === undefined ? (
          <section className="stage-surface rounded-[2rem] p-10 text-center text-hero-foreground">
            <h1 className="font-display text-3xl font-bold">{SITE.name}</h1>
            <p className="mt-3 text-hero-foreground/70">
              התאריכים הבאים בדרך. התקשרו לקו המידע לשמוע מתי האירוע הקרוב.
            </p>
          </section>
        ) : (
          <Hero event={next} />
        )}
        <InfoLine />
        <Upcoming events={rest} />
        <Experience />
        <SongRequest />
        <Listen />
        <Subscribe />
        <Faq />
        <SiteFooter />
      </main>
    </div>
  );
}
