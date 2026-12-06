import { useState } from "react";
import type { ReactElement } from "react";

import { About } from "@/components/site/about";
import { useDesign } from "@/components/site/design-context";
import { Faq } from "@/components/site/faq";
import { Hero } from "@/components/site/hero";
import { Band } from "@/components/site/stage-decor";
import { Testimonials } from "@/components/site/testimonials";
import { Upcoming } from "@/components/site/upcoming";
import { Videos } from "@/components/site/videos";
import type { AboutContent } from "@/lib/about";
import { TESTIMONIALS, VIDEOS } from "@/lib/content";
import type { TestimonialRow, VideoRow } from "@/lib/db.server";
import { emailStyle } from "@/lib/design";
import { emailPreviewHtml } from "@/lib/email-preview";
import { fromRow } from "@/lib/events";
import type { EventRowLike } from "@/lib/events";
import type { FaqItem } from "@/lib/faq";
import { SITE } from "@/lib/site";

const HEADING = "px-4 pt-5 pb-2 text-sm font-semibold text-muted-foreground";

// The previews are only to look at, so nothing inside them can be pressed.
export function EventPreview({ row }: { row: EventRowLike }): ReactElement {
  const undated = row.starts.length === 0;
  const event = fromRow({
    ...row,
    title: row.title === "" ? "כותרת האירוע" : row.title,
    starts: undated ? new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() : row.starts,
  });
  return (
    <div>
      {undated && (
        <p className="mx-4 mt-4 rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
          עוד לא נבחרו תאריך ושעה, ולכן מוצגים כאן תאריך ושעה לדוגמה.
        </p>
      )}
      <p className={HEADING}>כך זה נראה כשזה האירוע הקרוב, בראש האתר:</p>
      <div inert>
        <Hero event={event} />
      </div>
      <p className={HEADING}>וכך זה נראה ברשימת האירועים הבאים:</p>
      <div inert>
        <Band>
          <Upcoming events={[event]} />
        </Band>
      </div>
    </div>
  );
}

export function AboutPreview({ content }: { content: AboutContent }): ReactElement {
  return (
    <div inert>
      <Band tone="soft">
        <About content={content} />
      </Band>
    </div>
  );
}

export function FaqPreview({ items }: { items: Array<FaqItem> }): ReactElement {
  if (items.length === 0) {
    return <p className="p-6">אף שאלה לא מסומנת להצגה, ולכן האזור לא יופיע באתר.</p>;
  }
  // The questions can be opened here, to read the answers.
  return (
    <Band tone="soft">
      <Faq items={items} />
    </Band>
  );
}

export function VideosPreview({
  rows,
  shorts,
}: {
  rows: Array<VideoRow>;
  shorts: Array<string>;
}): ReactElement {
  const clips =
    rows.length === 0
      ? VIDEOS
      : rows.map((row) => ({ id: row.id, youtubeId: row.youtube_id, title: row.title }));
  return (
    <div inert>
      <Band tone="stage">
        <Videos clips={clips} shorts={shorts} />
      </Band>
    </div>
  );
}

export function PraisePreview({ rows }: { rows: Array<TestimonialRow> }): ReactElement {
  const items =
    rows.length === 0
      ? TESTIMONIALS
      : rows.map((row) => ({
          id: row.id,
          quote: row.quote,
          name: row.name,
          role: row.role ?? "",
        }));
  return (
    <div inert>
      <Band tone="soft">
        <Testimonials items={items} />
      </Band>
    </div>
  );
}

export function EmailPreview({
  subject,
  body,
  withRsvp,
}: {
  subject: string;
  body: string;
  withRsvp: boolean;
}): ReactElement {
  const design = useDesign();
  const [height, setHeight] = useState(600);
  const shownSubject = subject.trim() === "" ? "(עוד אין נושא)" : subject;
  const html = emailPreviewHtml(
    shownSubject,
    body.trim() === "" ? "(עוד אין תוכן להודעה)" : body,
    SITE.url,
    withRsvp,
    emailStyle(design.texts),
  );
  return (
    <div className="mx-auto max-w-2xl p-4">
      <dl className="rounded-2xl bg-card p-4 text-sm">
        <div className="flex gap-2">
          <dt className="text-muted-foreground">מאת:</dt>
          <dd className="font-semibold">{design.texts["brand.name"]}</dd>
        </div>
        <div className="mt-1 flex gap-2">
          <dt className="text-muted-foreground">נושא:</dt>
          <dd className="font-semibold">{shownSubject}</dd>
        </div>
      </dl>
      <iframe
        title="תצוגה מקדימה של המייל"
        sandbox="allow-same-origin"
        srcDoc={html}
        onLoad={(e) => {
          const page = e.currentTarget.contentDocument;
          if (page !== null) {
            setHeight(page.body.scrollHeight);
          }
        }}
        style={{ height: `${String(height)}px` }}
        className="pointer-events-none mt-3 w-full rounded-2xl border-0"
      />
      <p className="mt-3 text-sm text-muted-foreground">
        כל תוכנת מייל מציגה קצת אחרת. הקישורים בתצוגה הזו אינם פעילים.
      </p>
    </div>
  );
}
