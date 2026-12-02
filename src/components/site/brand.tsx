import type { ReactElement } from "react";

import { SITE } from "@/lib/site";

export const LOGO_SRC = "/brand-mark-v2.png";
export const BADGE_SRC = "/brand-badge.png";

export function BrandMark({ className = "h-10" }: { className?: string }): ReactElement {
  return (
    <img
      src={LOGO_SRC}
      alt={SITE.name}
      width={312}
      height={305}
      className={`${className} aspect-square w-auto shrink-0 object-contain`}
    />
  );
}

// Full badge artwork — the emblem plus the business name and tagline baked into the image. Only
// used where there's room for the text to stay readable (the footer); elsewhere BrandMark (the
// emblem alone) runs alongside the site's own live text instead.
export function BrandBadge({ className = "w-56" }: { className?: string }): ReactElement {
  return (
    <img
      src={BADGE_SRC}
      alt={SITE.name}
      width={500}
      height={546}
      className={`${className} object-contain`}
    />
  );
}
