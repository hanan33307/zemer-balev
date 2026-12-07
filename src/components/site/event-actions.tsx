import { Bell, Map as MapIcon, Navigation } from "lucide-react";
import type { ReactElement } from "react";

import { useDesign } from "@/components/site/design-context";
import { ShareEvent } from "@/components/site/share-event";
import { eventLocation, mapsUrl, wazeUrl } from "@/lib/events";
import type { ShowEvent } from "@/lib/events";

const STYLES = {
  // Navigation stands out; the rest sit in one quieter row.
  large: {
    box: "grid min-w-0 grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:items-center",
    main: "neon-glow col-span-3 inline-flex min-h-14 min-w-0 whitespace-normal py-2 text-center items-center justify-center gap-2 rounded-2xl bg-neon px-7 text-lg font-bold text-ink transition-transform hover:scale-[1.03]",
    other:
      "inline-flex min-h-14 min-w-0 whitespace-normal flex-col py-2 items-center justify-center gap-1 rounded-xl border border-hero-foreground/20 px-2 text-center text-xs font-medium text-hero-foreground transition-colors hover:border-neon/60 hover:bg-neon/10 hover:text-neon sm:min-h-11 sm:flex-row sm:gap-1.5 sm:px-4 sm:text-sm [&_svg]:size-4",
  },
  small: {
    box: "grid min-w-0 grid-cols-1 gap-2 min-[380px]:grid-cols-2 sm:col-span-3 sm:flex sm:flex-wrap sm:justify-end",
    main: "inline-flex min-h-11 min-w-0 whitespace-normal py-2 text-center items-center justify-center gap-2 rounded-xl bg-secondary px-4 text-sm font-medium transition-colors hover:bg-neon hover:text-ink",
    other:
      "inline-flex min-h-11 min-w-0 whitespace-normal py-2 text-center items-center justify-center gap-2 rounded-xl border border-border px-4 text-sm font-medium transition-colors hover:border-neon/60 hover:bg-primary/10 hover:text-primary",
  },
} as const;

export function EventActions({
  event,
  size,
}: {
  event: ShowEvent;
  size: "large" | "small";
}): ReactElement {
  const design = useDesign();
  const t = design.texts;
  const style = STYLES[size];
  const location = eventLocation(event);
  return (
    <div className={style.box}>
      {location.length > 0 && design.show.waze && (
        <a
          href={wazeUrl(location)}
          target="_blank"
          rel="noopener noreferrer"
          className={style.main}
        >
          <Navigation className="size-5 shrink-0" />
          {t["event.waze"]}
        </a>
      )}
      {location.length > 0 && design.show.map && (
        <a
          href={mapsUrl(location)}
          target="_blank"
          rel="noopener noreferrer"
          className={style.other}
        >
          <MapIcon className="size-5 shrink-0" />
          {t["event.map"]}
        </a>
      )}
      {design.show.remind && (
        <a
          href="#subscribe"
          className={location.length > 0 && design.show.waze ? style.other : style.main}
        >
          <Bell className="size-5 shrink-0" />
          {t["event.remind"]}
        </a>
      )}
      {design.show.share && <ShareEvent event={event} className={style.other} />}
    </div>
  );
}
