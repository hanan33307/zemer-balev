import type { ReactElement } from "react";

import { photoUrl } from "@/lib/gallery";
import type { ShowEvent } from "@/lib/events";

// The name (and picture) of the project an event belongs to, in the project's colour.
export function ProjectChip({ event }: { event: ShowEvent }): ReactElement | null {
  const name = event.projectName ?? "";
  if (name.length === 0) {
    return null;
  }
  const emblem = event.emblem ?? "";
  return (
    <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-neon px-3 py-0.5 text-xs font-bold text-ink">
      {emblem.length > 0 && (
        <img src={photoUrl(emblem)} alt="" className="size-5 shrink-0 rounded-full object-cover" />
      )}
      <span className="min-w-0 truncate">{name}</span>
    </span>
  );
}
