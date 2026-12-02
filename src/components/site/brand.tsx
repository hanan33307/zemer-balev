import type { ReactElement } from "react";

import { SITE } from "@/lib/site";

export const LOGO_SRC = "/brand-mark.png";

export function BrandMark({ className = "h-10" }: { className?: string }): ReactElement {
  return (
    <img
      src={LOGO_SRC}
      alt={SITE.name}
      width={487}
      height={487}
      className={`${className} aspect-square shrink-0 object-contain`}
    />
  );
}
