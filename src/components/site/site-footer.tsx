import { CirclePlay, ExternalLink, Mail } from "lucide-react";
import type { ReactElement } from "react";

import { BrandBadge } from "@/components/site/brand";
import { useDesign } from "@/components/site/design-context";
import { Container, EqualizerBars, GridBackdrop, WaveRule } from "@/components/site/stage-decor";
import { fromOtherPage, visibleLinks, withName } from "@/lib/design";
import type { SectionId } from "@/lib/design";

function linkIcon(target: string): typeof Mail {
  if (target.includes("youtube.com") || target.includes("youtu.be")) {
    return CirclePlay;
  }
  return target.startsWith("http") ? ExternalLink : Mail;
}

export function SiteFooter({
  absent = [],
  elsewhere = false,
}: {
  absent?: ReadonlyArray<SectionId>;
  elsewhere?: boolean;
}): ReactElement {
  const design = useDesign();
  const t = design.texts;
  const links = visibleLinks(design, design.footer, absent);
  return (
    <footer className="console relative overflow-hidden pt-12 pb-24 text-center text-hero-foreground">
      <GridBackdrop />

      <Container className="relative z-10">
        {design.show.footerBadge && <BrandBadge className="mx-auto w-48 max-w-full sm:w-64" />}

        <WaveRule className="mx-auto mt-6 max-w-[14rem]" />

        <div className="mx-auto mt-6 grid max-w-sm grid-cols-1 gap-3 sm:max-w-none sm:flex sm:flex-wrap sm:items-center sm:justify-center">
          {(elsewhere ? fromOtherPage(links) : links).map((link, index) => {
            const Icon = linkIcon(link.target);
            const outside = link.target.startsWith("http");
            return (
              <a
                key={link.id}
                href={link.target}
                target={outside ? "_blank" : undefined}
                rel={outside ? "noopener noreferrer" : undefined}
                className={
                  index === 0
                    ? "neon-glow inline-flex min-h-11 items-center justify-center py-2 text-center gap-2 rounded-xl bg-neon px-5 font-semibold text-ink transition-transform hover:scale-[1.04]"
                    : "inline-flex min-h-11 items-center justify-center py-2 text-center gap-2 rounded-xl border border-hero-foreground/20 px-5 font-medium transition-colors hover:border-neon/60 hover:text-neon"
                }
              >
                <Icon className="size-4" />
                {link.label}
              </a>
            );
          })}
        </div>

        <p className="mono-nums mt-8 text-[11px] text-hero-foreground/70">
          {`© ${String(new Date().getFullYear())} ${withName(t["footer.copyright"], t["brand.name"])}`}
        </p>
        <a
          href="/accessibility"
          className="mt-3 inline-flex min-h-11 items-center text-sm text-hero-foreground underline"
        >
          {t["footer.accessibility"]}
        </a>
        <a
          href="/privacy"
          className="mr-4 mt-3 inline-flex min-h-11 items-center text-sm text-hero-foreground underline"
        >
          {t["footer.privacy"]}
        </a>
        {t["footer.credit"] !== "" && (
          <p className="mt-2 text-[11px] text-hero-foreground/70">{t["footer.credit"]}</p>
        )}
        <a
          href="/admin"
          className="mt-1 inline-block px-3 py-1 text-xs text-hero-foreground/70 hover:text-neon"
        >
          {t["footer.admin"]}
        </a>
      </Container>

      <EqualizerBars className="absolute inset-x-0 bottom-0 h-16 opacity-60" />
    </footer>
  );
}
