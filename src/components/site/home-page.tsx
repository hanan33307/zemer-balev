import { Fragment } from "react";
import type { ReactElement } from "react";

import { About } from "@/components/site/about";
import { Contact } from "@/components/site/contact";
import { useDesign } from "@/components/site/design-context";
import { Faq } from "@/components/site/faq";
import { Gallery } from "@/components/site/gallery";
import { Hero } from "@/components/site/hero";
import { JoinMeter } from "@/components/site/join-meter";
import { PinnedPost } from "@/components/site/pinned-post";
import { ProjectBlock } from "@/components/site/project-block";
import { ProjectPopup } from "@/components/site/project-popup";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { SongRequest } from "@/components/site/song-request";
import { Band } from "@/components/site/stage-decor";
import { Subscribe } from "@/components/site/subscribe";
import { Testimonials } from "@/components/site/testimonials";
import { Timeline } from "@/components/site/timeline";
import { TuneVote } from "@/components/site/tune-vote";
import { Videos } from "@/components/site/videos";
import type { PublicData } from "@/lib/api";
import { TESTIMONIALS, VIDEOS } from "@/lib/content";
import type { Testimonial, VideoClip } from "@/lib/content";
import type { SectionId } from "@/lib/design";
import { pinnedIndex } from "@/lib/pinned";
import { EVENTS, fromRow, pastEvents, upcoming } from "@/lib/events";
import type { ShowEvent } from "@/lib/events";

// The whole public page, with its parts in the order chosen in the admin area.
// With preview on (inside the admin area) the explanation window does not open by itself.
export function HomePage({
  data,
  preview = false,
}: {
  data: PublicData;
  preview?: boolean;
}): ReactElement {
  const design = useDesign();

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

  const now = new Date();
  const list = upcoming(events, now);
  // Only real events from the database go in the archive, never the built-in examples.
  const past = data.ready && data.events.length > 0 ? pastEvents(events, now) : [];
  const [next] = list;
  const shown = design.sections.filter((item) => !item.hidden).map((item) => item.id);

  // The contact section already leaves room above the sign-up box.
  const afterContact = shown[shown.indexOf("subscribe") - 1] === "contact";
  const { meter, vote } = data.community;
  // The meter's button leads to where joining is done, when that part is on the page.
  const joinSection: SectionId = meter?.what === "coming" ? "next" : "subscribe";
  const joinTarget = shown.includes(joinSection)
    ? joinSection === "next"
      ? "#top"
      : "#subscribe"
    : null;
  const parts: Record<SectionId, ReactElement | null> = {
    project:
      data.project === null || !data.project.inPage ? null : (
        <ProjectBlock project={data.project} />
      ),
    next:
      next === undefined ? (
        <section
          id="top"
          className="console stage px-4 py-12 sm:py-20 text-center text-hero-foreground"
        >
          <h1 className="font-display text-3xl font-extrabold sm:text-4xl">
            {design.texts["brand.name"]}
          </h1>
          <p className="neon-text mt-3 font-display text-xl font-semibold">
            {design.texts["brand.tagline"]}
          </p>
          <p className="mt-4 text-hero-foreground/70">{design.texts["hero.empty"]}</p>
        </section>
      ) : (
        <Hero event={next} community={data.community} />
      ),
    // One sequence by date: what already took place, the next event, and those after it.
    events:
      list.length === 0 && past.length === 0 ? null : (
        <Band>
          <Timeline past={past} upcoming={list} shortNext={shown.includes("next")} />
        </Band>
      ),
    about: (
      <Band tone="soft">
        <About content={data.about} />
      </Band>
    ),
    videos: (
      <Band tone="stage">
        <Videos clips={clips} shorts={data.shorts} />
      </Band>
    ),
    testimonials: (
      <Band tone="soft">
        <Testimonials items={praise} />
      </Band>
    ),
    requests: <SongRequest />,
    contact: <Contact />,
    subscribe: (
      <Band className={afterContact ? "pb-10 sm:pb-20" : "py-10 sm:py-20"}>
        <Subscribe />
      </Band>
    ),
    gallery:
      data.photos.length === 0 ? null : (
        <Band tone="soft">
          <Gallery photos={data.photos} />
        </Band>
      ),
    meter:
      meter === null ? null : (
        <Band className="py-6 sm:py-10">
          <JoinMeter meter={meter} joinTarget={joinTarget} />
        </Band>
      ),
    vote:
      vote === null ? null : (
        <Band tone="soft">
          <TuneVote key={vote.round} vote={vote} />
        </Band>
      ),
    // The past events are part of the sequence above.
    past: null,
    faq:
      data.faq.length === 0 ? null : (
        <Band tone="soft">
          <Faq items={data.faq} />
        </Band>
      ),
  };

  const pinned = data.pinned === null ? null : <PinnedPost post={data.pinned} />;
  const pinnedAt = pinnedIndex(data.pinned?.place ?? "top", shown);

  // Sections that are switched on but have nothing to show; menu links skip them.
  const absent = shown.filter((id) => parts[id] === null);

  return (
    <div>
      <SiteHeader absent={absent} />
      <main
        id="main-content"
        tabIndex={-1}
        className="numbered-sections grid grid-cols-[minmax(0,1fr)]"
      >
        {shown.map((id, index) => (
          <Fragment key={id}>
            {pinned !== null && index === pinnedAt && pinned}
            {parts[id]}
          </Fragment>
        ))}
        {pinned !== null && pinnedAt >= shown.length && pinned}
        <SiteFooter absent={absent} />
      </main>
      {!preview && data.project !== null && (data.project.popup || data.project.floatButton) && (
        <ProjectPopup project={data.project} />
      )}
    </div>
  );
}
