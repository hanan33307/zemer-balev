import { Phone } from "lucide-react";
import type { ReactElement } from "react";

import { BrandMark } from "@/components/site/brand";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { SITE, telHref } from "@/lib/site";

const LINKS = [
  { href: "#services", label: "שירותים" },
  { href: "#events", label: "אירועים" },
  { href: "#videos", label: "תיעודים" },
  { href: "#testimonials", label: "המלצות" },
  { href: "#contact", label: "צור קשר" },
];

export function SiteHeader(): ReactElement {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <a href="#top" className="flex items-center gap-2.5">
          <BrandMark className="h-11" />
          <span className="flex flex-col leading-tight">
            <span className="font-display text-base font-bold sm:text-lg">{SITE.shortName}</span>
            <span className="hidden text-[11px] text-muted-foreground sm:block">
              {SITE.tagline}
            </span>
          </span>
        </a>

        <nav className="hidden items-center gap-6 text-sm font-medium lg:flex">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-muted-foreground transition-colors hover:text-primary"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <a
            href={telHref(SITE.infoLine)}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.03]"
          >
            <Phone className="size-4" />
            <span className="hidden sm:inline">חייגו אלינו</span>
            <span className="sm:hidden">חייגו</span>
          </a>
        </div>
      </div>
    </header>
  );
}
