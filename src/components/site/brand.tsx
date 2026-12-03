import { useDesign } from "@/components/site/design-context";
import type { ReactElement } from "react";

export const LOGO_SRC = "/brand-partial.png";
export const BADGE_SRC = "/brand-badge.png";

export function BrandMark({ className = "h-10" }: { className?: string }): ReactElement {
  const design = useDesign();
  return (
    <img
      src={design.logo === "" ? LOGO_SRC : design.logo}
      alt={design.texts["brand.name"]}
      width={design.logo === "" ? 338 : undefined}
      height={design.logo === "" ? 298 : undefined}
      className={`${className} w-auto shrink-0 object-contain`}
    />
  );
}

// Full badge artwork — the emblem plus the business name and tagline baked into the image. Only
// used where there's room for the text to stay readable (the footer); elsewhere BrandMark (the
// emblem alone) runs alongside the site's own live text instead.
export function BrandBadge({ className = "w-56" }: { className?: string }): ReactElement {
  const design = useDesign();
  return (
    <img
      src={design.badge === "" ? BADGE_SRC : design.badge}
      alt={design.texts["brand.name"]}
      width={design.badge === "" ? 500 : undefined}
      height={design.badge === "" ? 546 : undefined}
      className={`${className} object-contain`}
    />
  );
}
