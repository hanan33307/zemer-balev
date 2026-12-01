import type { ReactElement } from "react";

import { SITE } from "@/lib/site";

export const LOGO_SRC = "/logo.png";

export function BrandMark({
  className = "h-10",
  tone = "auto",
}: {
  className?: string;
  tone?: "auto" | "onDark";
}): ReactElement {
  const toneClass = tone === "onDark" ? "logo-on-dark" : "logo-auto";
  return (
    <img
      src={LOGO_SRC}
      alt={SITE.name}
      width={1247}
      height={1361}
      className={`${className} w-auto shrink-0 object-contain ${toneClass}`}
    />
  );
}
