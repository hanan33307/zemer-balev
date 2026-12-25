import { createFileRoute, notFound } from "@tanstack/react-router";
import type { ReactElement } from "react";

import { useTexts } from "@/components/site/design-context";
import { Hero } from "@/components/site/hero";
import { InviteGreeting } from "@/components/site/invite-greeting";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { Band } from "@/components/site/stage-decor";
import { Subscribe } from "@/components/site/subscribe";
import { loadDesign, loadEventCommunity, loadPublicEvent } from "@/lib/api";
import { DEFAULT_DESIGN } from "@/lib/design";
import { eventLink, isEventId } from "@/lib/event-page";
import { eventDate, formatDay, fromRow, timeText, venueText } from "@/lib/events";
import { SITE } from "@/lib/site";

export const Route = createFileRoute("/event/$id")({
  staticData: { sitemap: false },
  loader: async ({ params }) => {
    if (!isEventId(params.id)) {
      throw notFound();
    }
    const [row, design, community] = await Promise.all([
      loadPublicEvent({ data: { id: params.id } }),
      loadDesign(),
      loadEventCommunity({ data: { id: params.id } }),
    ]);
    if (row === null) {
      throw notFound();
    }
    return { row, design, community };
  },
  // What WhatsApp and Google show for the link: this event's name, time and picture.
  head: ({ loaderData }) => {
    if (loaderData === undefined) {
      return {};
    }
    const event = fromRow(loaderData.row);
    const texts = (loaderData.design ?? DEFAULT_DESIGN).texts;
    const title = `${event.title} · ${texts["brand.name"]}`;
    const description = [event.notice, formatDay(event), timeText(event), venueText(event)]
      .filter((part) => part !== undefined && part.length > 0)
      .join(" · ");
    const picture = `${SITE.url}/event-image/${event.id}`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { property: "og:image", content: picture },
        { property: "og:url", content: eventLink(event.id) },
        { name: "twitter:image", content: picture },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: EventPage,
});

function EventPage(): ReactElement {
  const { row, community } = Route.useLoaderData();
  const event = fromRow(row);
  const t = useTexts();
  const ended = eventDate(event).getTime() < Date.now();
  return (
    <div>
      <SiteHeader elsewhere />
      <main id="main-content" tabIndex={-1} className="grid grid-cols-[minmax(0,1fr)]">
        <Hero event={event} ended={ended} community={community} />
        {!ended && <InviteGreeting event={event} />}
        <p className="pt-6 text-center">
          <a
            href="/"
            className="inline-flex h-11 items-center rounded-full border border-border bg-card px-6 text-sm font-semibold"
          >
            {t["event.allEvents"]}
          </a>
        </p>
        <Band>
          <Subscribe />
        </Band>
        <SiteFooter elsewhere />
      </main>
    </div>
  );
}
