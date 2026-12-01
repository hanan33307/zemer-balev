import type { ReactElement } from "react";

import { SITE } from "@/lib/site";

export const LOGO_SRC = "/logo.png";

export function BrandMark({ className = "h-10" }: { className?: string }): ReactElement {
  return (
    <img
      src={LOGO_SRC}
      alt={SITE.name}
      width={600}
      height={681}
      className={`${className} w-auto shrink-0 object-contain`}
    />
  );
}
