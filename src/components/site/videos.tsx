import { ChevronLeft, ChevronRight, CirclePlay, ExternalLink } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ReactElement } from "react";

import { Reveal, SectionHead } from "@/components/site/stage-decor";
import { youtubeEmbedUrl, youtubeThumbUrl, youtubeWatchUrl } from "@/lib/content";
import type { VideoClip } from "@/lib/content";

const SLIDE_WIDTH = "w-[calc(50%-0.5rem)]";
const AUTO_ADVANCE_MS = 5000;

function Slide({
  clip,
  index,
  active,
  playing,
  onPick,
}: {
  clip: VideoClip;
  index: number;
  active: boolean;
  playing: boolean;
  onPick: () => void;
}): ReactElement {
  return (
    <div
      className={`overflow-hidden rounded-3xl border bg-card transition-all duration-500 ${
        active
          ? "scale-100 border-neon opacity-100 shadow-[0_0_0_1px_color-mix(in_oklch,var(--neon)_55%,transparent),0_20px_48px_-20px_color-mix(in_oklch,var(--neon)_55%,transparent)]"
          : "scale-95 border-border opacity-50 blur-[1.5px]"
      }`}
    >
      {playing ? (
        <div className="signal-ring relative aspect-video overflow-hidden bg-ink">
          <iframe
            src={`${youtubeEmbedUrl(clip.youtubeId)}&autoplay=1`}
            title={clip.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 size-full border-0"
          />
        </div>
      ) : (
        <button
          type="button"
          onClick={onPick}
          aria-label={`נגן את ${clip.title}`}
          className="group relative block aspect-video w-full overflow-hidden bg-ink"
        >
          <img
            src={youtubeThumbUrl(clip.youtubeId)}
            alt=""
            loading="lazy"
            className="size-full object-cover"
          />
          <span className="absolute inset-0 flex items-center justify-center bg-ink/30">
            <span
              className={`neon-glow flex items-center justify-center rounded-full bg-neon text-ink transition-transform duration-300 group-hover:scale-110 ${
                active ? "size-16" : "size-11"
              }`}
            >
              <CirclePlay className={active ? "size-9" : "size-6"} />
            </span>
          </span>
          <span className="mono-nums absolute top-2 right-2 rounded-md bg-ink/70 px-1.5 py-0.5 text-[10px] text-neon">
            {String(index + 1).padStart(2, "0")}
          </span>
        </button>
      )}
      <p className="truncate px-3 py-2.5 text-sm font-medium">{clip.title}</p>
    </div>
  );
}

export function Videos({ clips }: { clips: Array<VideoClip> }): ReactElement | null {
  const [activeIndex, setActiveIndex] = useState(0);
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<Array<HTMLDivElement | null>>([]);
  const activeIndexRef = useRef(0);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    const root = trackRef.current;
    if (root === null) {
      return () => {};
    }
    const observer = new IntersectionObserver(
      (entries) => {
        let best: { index: number; ratio: number } | null = null;
        for (const entry of entries) {
          let index = -1;
          for (const [i, el] of slideRefs.current.entries()) {
            if (el === entry.target) {
              index = i;
              break;
            }
          }
          if (index === -1) {
            continue;
          }
          if (best === null || entry.intersectionRatio > best.ratio) {
            best = { index, ratio: entry.intersectionRatio };
          }
        }
        if (best !== null && best.ratio > 0 && best.index !== activeIndexRef.current) {
          setActiveIndex(best.index);
          setPlayingIndex((current) => (current === activeIndexRef.current ? null : current));
        }
      },
      { root, threshold: [0, 0.25, 0.5, 0.75, 1], rootMargin: "0px -25% 0px -25%" },
    );
    for (const el of slideRefs.current) {
      if (el !== null) {
        observer.observe(el);
      }
    }
    return () => {
      observer.disconnect();
    };
  }, [clips.length]);

  useEffect(() => {
    slideRefs.current[0]?.scrollIntoView({ behavior: "auto", inline: "center", block: "nearest" });
    // Centers the opening slide once, before the user has touched anything.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-advance to the next clip every few seconds. Any change to activeIndex — whether from
  // this timer, an arrow click, or the user swiping — restarts the wait, and playing a clip
  // cancels it outright, so it never yanks a video out from under someone watching it.
  useEffect(() => {
    if (playingIndex !== null || clips.length <= 1) {
      return () => {};
    }
    const id = globalThis.setTimeout(() => {
      const nextIndex = (activeIndexRef.current + 1) % clips.length;
      setActiveIndex(nextIndex);
      slideRefs.current[nextIndex]?.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
    }, AUTO_ADVANCE_MS);
    return () => {
      globalThis.clearTimeout(id);
    };
  }, [activeIndex, playingIndex, clips.length]);

  if (clips.length === 0) {
    return null;
  }

  const active = clips[activeIndex] ?? clips[0];
  if (active === undefined) {
    return null;
  }

  function pick(index: number): void {
    setActiveIndex(index);
    setPlayingIndex(index);
    slideRefs.current[index]?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  }

  function goTo(index: number): void {
    const wrapped = (index + clips.length) % clips.length;
    setActiveIndex(wrapped);
    setPlayingIndex(null);
    slideRefs.current[wrapped]?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  }

  return (
    <section id="videos" className="scroll-mt-24">
      <Reveal>
        <SectionHead
          index="04 / ARCHIVE"
          title="תיעודים מאירועים שלנו"
          subtitle="גוללים הצידה בין הסרטונים"
        />
      </Reveal>

      <Reveal delay={80}>
        <div className="relative">
          <div
            ref={trackRef}
            className="filmstrip mt-8 flex snap-x snap-mandatory items-start gap-4 overflow-x-auto pb-3"
          >
            <div aria-hidden="true" className={`shrink-0 ${SLIDE_WIDTH}`} />
            {clips.map((clip, i) => (
              <div
                key={clip.id}
                ref={(el) => {
                  slideRefs.current[i] = el;
                }}
                data-index={i}
                className={`shrink-0 snap-center ${SLIDE_WIDTH}`}
              >
                <Slide
                  clip={clip}
                  index={i}
                  active={i === activeIndex}
                  playing={i === playingIndex}
                  onPick={() => {
                    pick(i);
                  }}
                />
              </div>
            ))}
            <div aria-hidden="true" className={`shrink-0 ${SLIDE_WIDTH}`} />
          </div>

          {clips.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => {
                  goTo(activeIndex - 1);
                }}
                aria-label="הסרטון הקודם"
                className="neon-glow absolute top-[calc(50%-0.75rem)] left-1 z-10 flex size-10 items-center justify-center rounded-full bg-neon text-ink transition-transform hover:scale-110 sm:left-3"
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  goTo(activeIndex + 1);
                }}
                aria-label="הסרטון הבא"
                className="neon-glow absolute top-[calc(50%-0.75rem)] right-1 z-10 flex size-10 items-center justify-center rounded-full bg-neon text-ink transition-transform hover:scale-110 sm:right-3"
              >
                <ChevronRight className="size-5" />
              </button>
            </>
          )}
        </div>
      </Reveal>

      <Reveal delay={140}>
        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="min-w-0 truncate text-lg font-bold">{active.title}</p>
          <a
            href={youtubeWatchUrl(active.youtubeId)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`צפייה ב-${active.title} ביוטיוב`}
            className="inline-flex shrink-0 items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-primary"
          >
            <ExternalLink className="size-4" />
            ביוטיוב
          </a>
        </div>
      </Reveal>
    </section>
  );
}
