import { Mail } from "lucide-react";
import { useEffect, useState } from "react";
import type { ReactElement } from "react";

import { BrandMark } from "@/components/site/brand";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { SITE } from "@/lib/site";

const LINKS = [
  { href: "#services", label: "שירותים" },
  { href: "#events", label: "אירועים" },
  { href: "#videos", label: "תיעודים" },
  { href: "#testimonials", label: "המלצות" },
  { href: "#contact", label: "צור קשר" },
];

export function SiteHeader(): ReactElement {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function onScroll(): void {
      setScrolled(globalThis.scrollY > 24);
    }
    onScroll();
    globalThis.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      globalThis.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <header
      className={`dark sticky top-0 z-40 bg-background text-foreground transition-all duration-300 ${
        scrolled
          ? "border-b border-neon/20 bg-background/90 backdrop-blur-xl"
          : "border-b border-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <a href="#top" className="group flex items-center gap-2.5">
          <BrandMark className="h-12 transition-transform duration-300 group-hover:scale-105" />
          <span className="flex flex-col leading-tight">
            <span className="font-display text-base font-extrabold tracking-tight sm:text-lg">
              {SITE.shortName}
            </span>
            <span className="mono-nums max-w-[46vw] truncate text-[10px] tracking-wider text-muted-foreground sm:max-w-none">
              {SITE.tagline}
            </span>
          </span>
        </a>

        <nav className="hidden items-center gap-6 text-sm font-medium lg:flex">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative text-muted-foreground transition-colors hover:text-primary after:absolute after:-bottom-1.5 after:inset-x-0 after:h-px after:origin-right after:scale-x-0 after:bg-neon after:transition-transform after:duration-300 hover:after:scale-x-100"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <a
            href="#contact"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-all hover:scale-[1.04]"
          >
            <Mail className="size-4" />
            <span className="hidden sm:inline">שליחת הודעה</span>
            <span className="sm:hidden">הודעה</span>
          </a>
        </div>
      </div>
    </header>
  );
}
