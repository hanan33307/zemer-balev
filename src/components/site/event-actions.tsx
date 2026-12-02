import { Bell, Map as MapIcon, Navigation } from "lucide-react";
import type { ReactElement } from "react";

import { ShareEvent } from "@/components/site/share-event";
import { eventLocation, mapsUrl, wazeUrl } from "@/lib/events";
import type { ShowEvent } from "@/lib/events";

const STYLES = {
  large: {
    box: "grid grid-cols-2 gap-3 lg:flex lg:flex-wrap",
    main: "neon-glow inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-neon px-3 lg:px-6 text-base font-bold text-ink transition-transform hover:scale-[1.03]",
    other:
      "inline-flex h-14 items-center justify-center gap-2 rounded-2xl border border-hero-foreground/20 px-3 lg:px-5 text-base font-medium text-hero-foreground transition-colors hover:border-neon/60 hover:text-neon",
  },
  small: {
    box: "grid grid-cols-2 gap-2 sm:col-span-3 sm:flex sm:flex-wrap sm:justify-end",
    main: "inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-secondary px-4 text-sm font-medium transition-colors hover:bg-neon hover:text-ink",
    other:
      "inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border px-4 text-sm font-medium transition-colors hover:border-neon/60 hover:text-primary",
  },
} as const;

export function EventActions({
  event,
  size,
}: {
  event: ShowEvent;
  size: "large" | "small";
}): ReactElement {
  const style = STYLES[size];
  const location = eventLocation(event);
  return (
    <div className={style.box}>
      {location.length > 0 && (
        <>
          <a href={wazeUrl(location)} target="_blank" rel="noopener noreferrer" className={style.main}>
            <Navigation className="size-5" />
            ניווט בוויז
          </a>
          <a href={mapsUrl(location)} target="_blank" rel="noopener noreferrer" className={style.other}>
            <MapIcon className="size-5" />
            הצגה במפה
          </a>
        </>
      )}
      <a href="#subscribe" className={location.length > 0 ? style.other : style.main}>
        <Bell className="size-5" />
        תזכורת
      </a>
      <ShareEvent event={event} className={style.other} />
    </div>
  );
}
