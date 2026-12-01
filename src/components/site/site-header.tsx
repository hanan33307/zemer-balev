import { Phone } from "lucide-react";
import type { ReactElement } from "react";

import { SITE, telHref } from "@/lib/site";

const LINKS = [
  { href: "#events", label: "אירועים" },
  { href: "#experience", label: "איך זה נראה" },
  { href: "#requests", label: "בקשת שיר" },
  { href: "#faq", label: "שאלות" },
];

export function SiteHeader(): ReactElement {
  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4">
        <a href="#top" className="flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-full bg-hero text-gold">
            ♪
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-lg font-bold">{SITE.name}</span>
            <span className="text-[11px] text-muted-foreground">{SITE.tagline}</span>
          </span>
        </a>

        <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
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

        <a
          href={telHref(SITE.infoLine)}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.03]"
        >
          <Phone className="size-4" />
          <span className="hidden sm:inline">קו המידע</span>
          <span className="sm:hidden">חייגו</span>
        </a>
      </div>
    </header>
  );
}
