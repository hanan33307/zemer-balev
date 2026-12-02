import { ChevronLeft, ChevronRight, CirclePlay, ExternalLink } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ReactElement, SyntheticEvent } from "react";

import { Reveal, SectionHead } from "@/components/site/stage-decor";
import { youtubeEmbedUrl, youtubeThumbUrl, youtubeWatchUrl } from "@/lib/content";
import type { VideoClip } from "@/lib/content";

const SLIDE_WIDTH = "w-[calc(50%-0.5rem)]";
const AUTO_ADVANCE_MS = 5000;
// A thumbnail counts as a short once it's clearly taller than wide.
const PORTRAIT_RATIO = 1.15;

function Slide({
  clip,
  index,
  active,
  playing,
  isShort,
  onPick,
  onThumbLoad,
}: {
  clip: VideoClip;
  index: number;
  active: boolean;
  playing: boolean;
  isShort: boolean;
  onPick: () => void;
  onThumbLoad: (event: SyntheticEvent<HTMLImageElement>) => void;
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
            onLoad={onThumbLoad}
            className={`size-full ${isShort ? "object-contain" : "object-cover"}`}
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
  const hasLoop = clips.length > 1;
  const extended: Array<VideoClip> = hasLoop
    ? [...clips.slice(-1), ...clips, ...clips.slice(0, 1)]
    : clips;

  const [position, setPosition] = useState(hasLoop ? 1 : 0);
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);
  const [shorts, setShorts] = useState<Record<string, boolean>>({});
  const trackRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<Array<HTMLDivElement | null>>([]);
  const positionRef = useRef(position);

  function realForPosition(pos: number): number {
    if (!hasLoop) {
      return pos;
    }
    if (pos <= 0) {
      return clips.length - 1;
    }
    if (pos >= extended.length - 1) {
      return 0;
    }
    return pos - 1;
  }

  function positionForReal(real: number): number {
    return hasLoop ? real + 1 : real;
  }

  function isClonePosition(pos: number): boolean {
    return hasLoop && (pos === 0 || pos === extended.length - 1);
  }

  // Scrolls only the carousel's own track, never scrollIntoView: that call climbs to ancestor
  // scrollers and was yanking the whole page down to this section on every auto-advance tick.
  function scrollToPosition(pos: number, smooth: boolean): void {
    const root = trackRef.current;
    const slide = slideRefs.current[pos];
    if (root === null || slide === null || slide === undefined) {
      return;
    }
    const target = slide.offsetLeft - (root.clientWidth - slide.clientWidth) / 2;
    root.scrollTo({ left: target, behavior: smooth ? "smooth" : "auto" });
  }

  useEffect(() => {
    positionRef.current = position;
  }, [position]);

  // Tracks which slide is centered as the user scrolls or swipes by hand, not only through our
  // own buttons and timer.
  useEffect(() => {
    const root = trackRef.current;
    if (root === null) {
      return () => {};
    }
    const observer = new IntersectionObserver(
      (entries) => {
        let best: { pos: number; ratio: number } | null = null;
        for (const entry of entries) {
          let pos = -1;
          for (const [i, el] of slideRefs.current.entries()) {
            if (el === entry.target) {
              pos = i;
              break;
            }
          }
          if (pos === -1) {
            continue;
          }
          if (best === null || entry.intersectionRatio > best.ratio) {
            best = { pos, ratio: entry.intersectionRatio };
          }
        }
        if (best !== null && best.ratio > 0 && best.pos !== positionRef.current) {
          const previousReal = realForPosition(positionRef.current);
          setPosition(best.pos);
          setPlayingIndex((current) => (current === previousReal ? null : current));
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [extended.length]);

  // Once scrolling truly settles on a cloned edge slide, snap invisibly to the real slide it
  // doubles for — the content is pixel-identical, so nothing appears to move.
  useEffect(() => {
    const root = trackRef.current;
    if (root === null || !hasLoop) {
      return () => {};
    }
    let timer: ReturnType<typeof globalThis.setTimeout> | null = null;
    function settle(): void {
      if (isClonePosition(positionRef.current)) {
        const real = realForPosition(positionRef.current);
        const mirrored = positionForReal(real);
        scrollToPosition(mirrored, false);
        setPosition(mirrored);
      }
    }
    function onScroll(): void {
      if (timer !== null) {
        globalThis.clearTimeout(timer);
      }
      timer = globalThis.setTimeout(settle, 140);
    }
    root.addEventListener("scroll", onScroll, { passive: true });
    root.addEventListener("scrollend", settle);
    return () => {
      root.removeEventListener("scroll", onScroll);
      root.removeEventListener("scrollend", settle);
      if (timer !== null) {
        globalThis.clearTimeout(timer);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasLoop, extended.length]);

  useEffect(() => {
    scrollToPosition(hasLoop ? 1 : 0, false);
    // Centers the opening slide once, before the user has touched anything.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-advance one slide at a time. Any position change restarts the wait, and playing a clip
  // cancels it outright, so it never yanks a video out from under someone watching it.
  useEffect(() => {
    if (playingIndex !== null || extended.length <= 1) {
      return () => {};
    }
    const id = globalThis.setTimeout(() => {
      step(1);
    }, AUTO_ADVANCE_MS);
    return () => {
      globalThis.clearTimeout(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [position, playingIndex, extended.length]);

  if (clips.length === 0) {
    return null;
  }

  const active = clips[realForPosition(position)] ?? clips[0];
  if (active === undefined) {
    return null;
  }

  function step(direction: 1 | -1): void {
    const target = position + direction;
    if (target < 0 || target >= extended.length) {
      return;
    }
    setPosition(target);
    setPlayingIndex(null);
    scrollToPosition(target, true);
  }

  function pick(pos: number): void {
    setPosition(pos);
    setPlayingIndex(realForPosition(pos));
    scrollToPosition(pos, true);
  }

  function markShort(clip: VideoClip, event: SyntheticEvent<HTMLImageElement>): void {
    const img = event.currentTarget;
    const portrait = img.naturalHeight > img.naturalWidth * PORTRAIT_RATIO;
    if (!portrait) {
      return;
    }
    setShorts((current) =>
      current[clip.id] === true ? current : { ...current, [clip.id]: true },
    );
  }

  return (
    <section id="videos" className="scroll-mt-24">
      <Reveal>
        <SectionHead
          index="03 / ARCHIVE"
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
            {extended.map((clip, pos) => {
              const real = realForPosition(pos);
              const keySuffix = isClonePosition(pos) ? `clone-${String(pos)}` : String(real);
              return (
                <div
                  key={`${clip.id}-${keySuffix}`}
                  ref={(el) => {
                    slideRefs.current[pos] = el;
                  }}
                  className={`shrink-0 snap-center ${SLIDE_WIDTH}`}
                >
                  <Slide
                    clip={clip}
                    index={real}
                    active={pos === position}
                    playing={real === playingIndex}
                    isShort={shorts[clip.id] === true}
                    onPick={() => {
                      pick(pos);
                    }}
                    onThumbLoad={(event) => {
                      markShort(clip, event);
                    }}
                  />
                </div>
              );
            })}
            <div aria-hidden="true" className={`shrink-0 ${SLIDE_WIDTH}`} />
          </div>

          {extended.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => {
                  step(-1);
                }}
                aria-label="הסרטון הקודם"
                className="neon-glow absolute top-[calc(50%-0.75rem)] left-1 z-10 flex size-10 items-center justify-center rounded-full bg-neon text-ink transition-transform hover:scale-110 sm:left-3"
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  step(1);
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
