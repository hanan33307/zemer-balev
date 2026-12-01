import { CirclePlay, Headphones } from "lucide-react";
import type { ReactElement } from "react";

import { SITE, telHref } from "@/lib/site";

const CLIPS = [
  { title: "ניגון פתיחה", place: "זיץ אלול, ירושלים", length: "4:12" },
  { title: "שירה בציבור", place: "ערב סליחות, בני ברק", length: "6:38" },
  { title: "ניגון סיום", place: "זיץ חנוכה, צפת", length: "8:05" },
];

function Bars(): ReactElement {
  const bars = Array.from({ length: 28 }, (_, i) => i);
  return (
    <div aria-hidden="true" className="flex h-10 items-end gap-[2px]">
      {bars.map((i) => (
        <span
          key={i}
          className="w-[3px] rounded-full bg-primary/25"
          style={{ height: `${String(20 + Math.abs(Math.sin(i * 0.9)) * 80)}%` }}
        />
      ))}
    </div>
  );
}

export function Listen(): ReactElement {
  return (
    <section id="listen" className="scroll-mt-24">
      <div className="text-center">
        <h2 className="font-display text-3xl font-bold">להתרשם מהערבים</h2>
        <p className="mt-2 text-muted-foreground">קטעים קצרים מערבים קודמים</p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {CLIPS.map((clip) => (
          <article key={clip.title} className="rounded-3xl bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="inline-flex size-11 items-center justify-center rounded-full bg-secondary text-primary">
                <CirclePlay className="size-6" />
              </span>
              <span dir="ltr" className="text-sm tabular-nums text-muted-foreground">
                {clip.length}
              </span>
            </div>
            <h3 className="mt-4 font-display text-lg font-bold">{clip.title}</h3>
            <p className="text-sm text-muted-foreground">{clip.place}</p>
            <div className="mt-4">
              <Bars />
            </div>
          </article>
        ))}
      </div>

      <p className="mt-5 flex flex-wrap items-center justify-center gap-2 text-center text-sm text-muted-foreground">
        <Headphones className="size-4" />
        ההקלטות יעלו בקרוב. בינתיים אפשר לשמוע קטע בקו המידע:
        <a href={telHref(SITE.infoLine)} dir="ltr" className="font-medium text-primary underline">
          {SITE.infoLine}
        </a>
      </p>
    </section>
  );
}
