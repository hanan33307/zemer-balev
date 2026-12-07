import { ChevronLeft, ChevronRight, CirclePlay, ExternalLink } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ReactElement } from "react";

import { useTexts } from "@/components/site/design-context";
import { Reveal, SectionHead } from "@/components/site/stage-decor";
import { Button } from "@/components/ui/button";
import { youtubeEmbedUrl, youtubeThumbUrl, youtubeWatchUrl } from "@/lib/content";
import type { VideoClip } from "@/lib/content";

const SLIDE_WIDTH = "w-[84%] sm:w-[calc(50%-0.5rem)]";
// On wide screens a short is exactly as tall as a landscape slide: its width is (9/16)² of theirs.
// On smaller screens that would be too narrow to watch, so there it stays larger.
const SHORT_WIDTH = "w-[min(17rem,72%)] lg:w-[calc((50%-0.5rem-2px)*0.3164+2px)]";
const AUTO_ADVANCE_MS = 5000;

function Slide({
  clip,
  index,
  active,
  playing,
  isShort,
  onPick,
}: {
  clip: VideoClip;
  index: number;
  active: boolean;
  playing: boolean;
  isShort: boolean;
  onPick: () => void;
}): ReactElement {
  // A short fills a tall frame; its thumbnail's side bars fall outside the crop.
  const frame = isShort ? "aspect-[9/16]" : "aspect-video";
  return (
    <div
      className={`overflow-hidden rounded-3xl border bg-card transition-all duration-500 ${
        active
          ? "scale-100 border-neon opacity-100 shadow-[0_0_0_1px_color-mix(in_oklch,var(--neon)_55%,transparent),0_20px_48px_-20px_color-mix(in_oklch,var(--neon)_55%,transparent)]"
          : "scale-95 border-border opacity-50 blur-[1.5px]"
      }`}
    >
      {playing ? (
        <div className={`signal-ring relative overflow-hidden bg-ink ${frame}`}>
          <iframe
            src={`${youtubeEmbedUrl(clip.youtubeId)}&autoplay=1`}
            title={clip.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 size-full border-0"
          />
        </div>
      ) : (
        <Button
          type="button"
          onClick={onPick}
          aria-label={`נגן את ${clip.title}`}
          variant="ghost"
          className={`group relative block h-auto rounded-none p-0 w-full overflow-hidden bg-ink [&_svg]:size-9 ${frame}`}
        >
          <img
            src={youtubeThumbUrl(clip.youtubeId)}
            alt=""
            loading="lazy"
            className="absolute inset-0 size-full object-cover"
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
        </Button>
      )}
      <p className="truncate px-3 py-2.5 text-sm font-medium">{clip.title}</p>
    </div>
  );
}

export function Videos({
  clips,
  shorts,
}: {
  clips: Array<VideoClip>;
  shorts: Array<string>;
}): ReactElement | null {
  const t = useTexts();
  const hasLoop = clips.length > 1;
  const extended: Array<VideoClip> = hasLoop
    ? [...clips.slice(-1), ...clips, ...clips.slice(0, 1)]
    : clips;

  const [position, setPosition] = useState(hasLoop ? 1 : 0);
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);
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

  function centredPosition(root: HTMLDivElement): number {
    const box = root.getBoundingClientRect();
    const middle = box.left + box.width / 2;
    let best = positionRef.current;
    let distance = Number.POSITIVE_INFINITY;
    for (const [i, el] of slideRefs.current.entries()) {
      if (el !== null) {
        const slide = el.getBoundingClientRect();
        const away = Math.abs(slide.left + slide.width / 2 - middle);
        if (away < distance) {
          best = i;
          distance = away;
        }
      }
    }
    return best;
  }

  // Once scrolling truly settles, by hand or by our own buttons and timer, adopts the centred
  // slide. A cloned edge slide snaps invisibly to the real one it doubles for.
  useEffect(() => {
    const root = trackRef.current;
    if (root === null) {
      return () => {};
    }
    const track = root;
    let timer: ReturnType<typeof globalThis.setTimeout> | null = null;
    function settle(): void {
      const centred = centredPosition(track);
      const previousReal = realForPosition(positionRef.current);
      const real = realForPosition(centred);
      const target = isClonePosition(centred) ? positionForReal(real) : centred;
      if (target !== centred) {
        scrollToPosition(target, false);
      }
      if (real !== previousReal) {
        setPlayingIndex((current) => (current === previousReal ? null : current));
      }
      positionRef.current = target;
      setPosition(target);
    }
    function onScroll(): void {
      if (timer !== null) {
        globalThis.clearTimeout(timer);
      }
      timer = globalThis.setTimeout(settle, 140);
    }
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      track.removeEventListener("scroll", onScroll);
      if (timer !== null) {
        globalThis.clearTimeout(timer);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [extended.length]);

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

  return (
    <section id="videos" className="scroll-mt-24">
      <Reveal>
        <SectionHead
          index={t["videos.label"]}
          title={t["videos.title"]}
          subtitle={t["videos.subtitle"]}
        />
      </Reveal>

      <Reveal delay={80}>
        <div className="relative">
          <div
            ref={trackRef}
            className="filmstrip mt-8 flex snap-x snap-mandatory items-center gap-4 overflow-x-auto pb-3"
          >
            <div aria-hidden="true" className={`shrink-0 ${SLIDE_WIDTH}`} />
            {extended.map((clip, pos) => {
              const real = realForPosition(pos);
              const isShort = shorts.includes(clip.youtubeId);
              const keySuffix = isClonePosition(pos) ? `clone-${String(pos)}` : String(real);
              return (
                <div
                  key={`${clip.id}-${keySuffix}`}
                  ref={(el) => {
                    slideRefs.current[pos] = el;
                  }}
                  className={`shrink-0 snap-center ${isShort ? SHORT_WIDTH : SLIDE_WIDTH}`}
                >
                  <Slide
                    clip={clip}
                    index={real}
                    active={pos === position}
                    playing={real === playingIndex}
                    isShort={isShort}
                    onPick={() => {
                      pick(pos);
                    }}
                  />
                </div>
              );
            })}
            <div aria-hidden="true" className={`shrink-0 ${SLIDE_WIDTH}`} />
          </div>

          {extended.length > 1 && (
            <div className="mt-3 flex justify-center gap-4 sm:contents">
              <Button
                type="button"
                onClick={() => {
                  step(-1);
                }}
                aria-label="הסרטון הקודם"
                variant="ghost"
                size="icon"
                className="neon-glow z-10 flex size-11 sm:absolute sm:top-[calc(50%-0.75rem)] items-center justify-center rounded-full bg-neon text-ink transition-transform hover:scale-110 sm:left-3"
              >
                <ChevronLeft className="size-5" />
              </Button>
              <Button
                type="button"
                onClick={() => {
                  step(1);
                }}
                aria-label="הסרטון הבא"
                variant="ghost"
                size="icon"
                className="neon-glow z-10 flex size-11 sm:absolute sm:top-[calc(50%-0.75rem)] items-center justify-center rounded-full bg-neon text-ink transition-transform hover:scale-110 sm:right-3"
              >
                <ChevronRight className="size-5" />
              </Button>
            </div>
          )}
        </div>
      </Reveal>

      <Reveal delay={140}>
        <div className="mt-4 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-3">
          <p className="min-w-0 text-base font-bold sm:text-lg">{active.title}</p>
          <a
            href={youtubeWatchUrl(active.youtubeId)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`צפייה ב-${active.title} ביוטיוב`}
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-primary"
          >
            <ExternalLink className="size-4" />
            {t["videos.youtube"]}
          </a>
        </div>
      </Reveal>
    </section>
  );
}
