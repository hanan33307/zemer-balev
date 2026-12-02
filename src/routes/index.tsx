import { createFileRoute } from "@tanstack/react-router";

import type { ReactElement } from "react";

import { About } from "@/components/site/about";
import { Contact } from "@/components/site/contact";
import { Faq } from "@/components/site/faq";
import { Hero } from "@/components/site/hero";
import { Services } from "@/components/site/services";
import { SiteFooter } from "@/components/site/site-footer";
import { Band } from "@/components/site/stage-decor";
import { SiteHeader } from "@/components/site/site-header";
import { SongRequest } from "@/components/site/song-request";
import { Subscribe } from "@/components/site/subscribe";
import { Testimonials } from "@/components/site/testimonials";
import { Upcoming } from "@/components/site/upcoming";
import { Videos } from "@/components/site/videos";
import { loadPublicData } from "@/lib/api";
import { TESTIMONIALS, VIDEOS } from "@/lib/content";
import type { Testimonial, VideoClip } from "@/lib/content";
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
      { property: "og:image", content: `${SITE.url}/brand-partial.png` },
      { property: "og:url", content: SITE.url },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index(): ReactElement {
  const data = Route.useLoaderData();

  const events: Array<ShowEvent> =
    data.ready && data.events.length > 0 ? data.events.map(fromRow) : EVENTS;
  const clips: Array<VideoClip> =
    data.ready && data.videos.length > 0
      ? data.videos.map((row) => ({ id: row.id, youtubeId: row.youtube_id, title: row.title }))
      : VIDEOS;

  const praise: Array<Testimonial> =
    data.testimonials.length > 0
      ? data.testimonials.map((row) => ({
          id: row.id,
          quote: row.quote,
          name: row.name,
          role: row.role ?? "",
        }))
      : TESTIMONIALS;

  const list = upcoming(events, new Date());
  const [next, ...rest] = list;

  return (
    <div>
      <SiteHeader />
      <main
        id="main-content"
        tabIndex={-1}
        className="numbered-sections grid grid-cols-[minmax(0,1fr)]"
      >
        {next === undefined ? (
          <section id="top" className="console stage py-20 text-center text-hero-foreground">
            <h1 className="font-display text-4xl font-extrabold">{SITE.name}</h1>
            <p className="neon-text mt-3 font-display text-xl font-semibold">{SITE.tagline}</p>
            <p className="mt-4 text-hero-foreground/70">
              התאריכים הבאים בדרך. השאירו פרטים ונעדכן אתכם ראשונים.
            </p>
          </section>
        ) : (
          <Hero event={next} />
        )}

        {rest.length > 0 && (
          <Band>
            <Upcoming events={rest} />
          </Band>
        )}
        <Band tone="soft">
          <About content={data.about} />
        </Band>
        <Band tone="stage">
          <Videos clips={clips} shorts={data.shorts} />
        </Band>
        <Band>
          <Services />
        </Band>
        <Band tone="soft">
          <Testimonials items={praise} />
        </Band>

        <SongRequest />

        <Contact />

        <Band className="pb-14 sm:pb-20">
          <Subscribe />
        </Band>
        <Band tone="soft">
          <Faq />
        </Band>

        <SiteFooter />
      </main>
    </div>
  );
}
