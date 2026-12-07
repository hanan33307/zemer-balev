import { Bell, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { ReactElement } from "react";

import { BrandMark } from "@/components/site/brand";
import { useDesign } from "@/components/site/design-context";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { Button } from "@/components/ui/button";
import { fromOtherPage, visibleLinks } from "@/lib/design";
import type { SectionId } from "@/lib/design";

// "absent": sections of the home page with nothing to show now (see visibleLinks).
export function SiteHeader({
  absent = [],
  elsewhere = false,
}: {
  absent?: ReadonlyArray<SectionId>;
  elsewhere?: boolean;
}): ReactElement {
  const design = useDesign();
  const t = design.texts;
  const placed = elsewhere ? fromOtherPage : (list: typeof design.nav) => list;
  const links = placed(visibleLinks(design, design.nav, absent));
  const [button] = placed(visibleLinks(design, [design.headerButton], absent));
  const menu = button === undefined ? links : [...links, button];
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    function onScroll(): void {
      setScrolled(globalThis.scrollY > 24);
      const room = globalThis.document.documentElement.scrollHeight - globalThis.innerHeight;
      setProgress(room > 0 ? Math.min(1, globalThis.scrollY / room) : 0);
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
      <div className="mx-auto grid min-h-16 max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-3 sm:flex sm:justify-between sm:gap-3 sm:px-4">
        <a
          href={elsewhere ? "/" : "#top"}
          className="group flex min-w-0 items-center gap-2 sm:gap-2.5"
        >
          <BrandMark className="h-10 shrink-0 transition-transform duration-300 group-hover:scale-105 sm:h-12" />
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="font-display text-sm font-extrabold tracking-normal sm:text-lg">
              {t["brand.shortName"]}
            </span>
            <span className="mono-nums text-[10px] leading-relaxed tracking-normal text-muted-foreground">
              {t["brand.tagline"]}
            </span>
          </span>
        </a>

        <nav className="hidden items-center gap-6 text-sm font-medium lg:flex">
          {links.map((link) => (
            <a
              key={link.id}
              href={link.target}
              className="relative text-muted-foreground transition-colors hover:text-primary after:absolute after:-bottom-1.5 after:inset-x-0 after:h-px after:origin-right after:scale-x-0 after:bg-neon after:transition-transform after:duration-300 hover:after:scale-x-100"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {design.show.themeToggle && <ThemeToggle />}
          {button !== undefined && (
            <a
              href={button.target}
              className="hidden h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-all hover:scale-[1.04] sm:inline-flex"
            >
              <Bell className="size-4" />
              {button.label}
            </a>
          )}
          <Button
            type="button"
            aria-label={menuOpen ? "סגירת התפריט" : "פתיחת התפריט"}
            aria-expanded={menuOpen}
            onClick={() => {
              setMenuOpen((open) => !open);
            }}
            variant="ghost"
            size="icon"
            className="inline-flex size-11 items-center justify-center rounded-full border border-border bg-card/60 lg:hidden"
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </div>

      {menuOpen && (
        <nav className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-neon/20 bg-background px-4 pb-4 lg:hidden">
          <ul className="mx-auto grid max-w-6xl">
            {menu.map((link) => (
              <li key={link.id}>
                <a
                  href={link.target}
                  onClick={() => {
                    setMenuOpen(false);
                  }}
                  className="flex min-h-12 items-center py-2 border-b border-border/60 text-base font-medium"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <div
        aria-hidden="true"
        className="absolute bottom-0 right-0 h-[3px] bg-neon shadow-[0_0_10px_var(--neon)]"
        style={{ width: `${String(progress * 100)}%` }}
      />
    </header>
  );
}
