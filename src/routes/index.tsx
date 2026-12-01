import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import type { ReactElement } from "react";

import { About } from "@/components/site/about";
import { Contact } from "@/components/site/contact";
import { Faq } from "@/components/site/faq";
import { Hero } from "@/components/site/hero";
import { InfoLine } from "@/components/site/info-line";
import { Services } from "@/components/site/services";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { SongRequest } from "@/components/site/song-request";
import { Subscribe } from "@/components/site/subscribe";
import { Testimonials } from "@/components/site/testimonials";
import { Upcoming } from "@/components/site/upcoming";
import { Videos } from "@/components/site/videos";
import { loadPublicData } from "@/lib/api";
import { VIDEOS } from "@/lib/content";
import type { VideoClip } from "@/lib/content";
import { EVENTS, fromRow, upcoming } from "@/lib/events";
import type { ShowEvent } from "@/lib/events";
import { SITE } from "@/lib/site";

const TITLE = `${SITE.name} — ${SITE.tagline}`;
const DESC =
  "בית להפקות מוזיקה חיה: ליווי חופות, תפילות חג וערבי שירה וזיצים. תאריכים, תיעודים מאירועים וקו מידע.";

export const Route = createFileRoute("/")({
  loader: () => loadPublicData(),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "/logo.png" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index(): ReactElement {
  const data = Route.useLoaderData();
  const [songWish, setSongWish] = useState("");

  function requestSong(song: string): void {
    setSongWish(song);
    globalThis.document.querySelector("#contact")?.scrollIntoView({ behavior: "smooth" });
  }

  const events: Array<ShowEvent> =
    data.ready && data.events.length > 0 ? data.events.map(fromRow) : EVENTS;
  const clips: Array<VideoClip> =
    data.ready && data.videos.length > 0
      ? data.videos.map((row) => ({ id: row.id, youtubeId: row.youtube_id, title: row.title }))
      : VIDEOS;

  const list = upcoming(events, new Date());
  const [next, ...rest] = list;

  return (
    <div>
      <SiteHeader />
      <main className="mx-auto grid max-w-6xl gap-14 px-4 py-6 sm:gap-20 sm:py-10">
        {next === undefined ? (
          <section
            id="top"
            className="stage-surface rounded-[2rem] p-10 text-center text-hero-foreground"
          >
            <h1 className="font-display text-4xl font-bold">{SITE.name}</h1>
            <p className="mt-3 font-display text-xl text-gold">{SITE.tagline}</p>
            <p className="mt-4 text-hero-foreground/70">
              התאריכים הבאים בדרך. התקשרו לקו המידע לשמוע מתי האירוע הקרוב.
            </p>
          </section>
        ) : (
          <Hero event={next} />
        )}
        <Services />
        <InfoLine />
        <Upcoming events={rest} />
        <About />
        <Videos clips={clips} />
        <Testimonials />
        <SongRequest onRequest={requestSong} />
        <Contact prefill={songWish} />
        <Subscribe />
        <Faq />
        <SiteFooter />
      </main>
    </div>
  );
}
