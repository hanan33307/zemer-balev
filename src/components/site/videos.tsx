import { CirclePlay, ExternalLink } from "lucide-react";
import { useState } from "react";
import type { ReactElement } from "react";

import { Reveal, SectionHead } from "@/components/site/stage-decor";
import { youtubeEmbedUrl, youtubeThumbUrl, youtubeWatchUrl } from "@/lib/content";
import type { VideoClip } from "@/lib/content";

function Stage({
  clip,
  playing,
  onPlay,
}: {
  clip: VideoClip;
  playing: boolean;
  onPlay: () => void;
}): ReactElement {
  if (playing) {
    return (
      <div className="signal-ring relative aspect-video overflow-hidden rounded-3xl bg-ink">
        <iframe
          key={clip.id}
          src={`${youtubeEmbedUrl(clip.youtubeId)}&autoplay=1`}
          title={clip.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 size-full border-0"
        />
      </div>
    );
  }
  return (
    <button
      type="button"
      onClick={onPlay}
      aria-label={`נגן את ${clip.title}`}
      className="group relative block aspect-video w-full overflow-hidden rounded-3xl border border-border bg-ink"
    >
      <img
        src={youtubeThumbUrl(clip.youtubeId)}
        alt=""
        className="size-full object-cover opacity-75 transition-opacity duration-300 group-hover:opacity-90"
      />
      <span className="absolute inset-0 flex items-center justify-center bg-ink/30 transition-colors duration-300 group-hover:bg-ink/20">
        <span className="neon-glow flex size-16 items-center justify-center rounded-full bg-neon text-ink transition-transform duration-300 group-hover:scale-110">
          <CirclePlay className="size-9" />
        </span>
      </span>
    </button>
  );
}

function FilmstripItem({
  clip,
  index,
  active,
  onPick,
}: {
  clip: VideoClip;
  index: number;
  active: boolean;
  onPick: () => void;
}): ReactElement {
  return (
    <button
      type="button"
      onClick={onPick}
      aria-label={`נגן את ${clip.title}`}
      className={`group relative w-36 shrink-0 snap-start overflow-hidden rounded-2xl border bg-card text-right transition-all duration-300 sm:w-44 ${
        active
          ? "border-neon shadow-[0_0_0_1px_color-mix(in_oklch,var(--neon)_55%,transparent),0_16px_36px_-18px_color-mix(in_oklch,var(--neon)_55%,transparent)]"
          : "border-border hover:-translate-y-1 hover:border-neon/50"
      }`}
    >
      <div className="relative aspect-video overflow-hidden bg-ink">
        <img
          src={youtubeThumbUrl(clip.youtubeId)}
          alt=""
          loading="lazy"
          className={`size-full object-cover transition-all duration-500 ${
            active ? "opacity-100" : "opacity-65 group-hover:opacity-90"
          }`}
        />
        <span className="mono-nums absolute top-1.5 right-1.5 rounded-md bg-ink/70 px-1.5 py-0.5 text-[10px] text-neon">
          {String(index + 1).padStart(2, "0")}
        </span>
        {active ? (
          <span className="mono-nums absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 rounded-full bg-ink/80 px-2 py-0.5 text-[10px] text-neon">
            <span className="animate-glow-pulse size-1 rounded-full bg-neon" />
            NOW PLAYING
          </span>
        ) : (
          <span className="absolute inset-0 flex items-center justify-center bg-ink/0 opacity-0 transition-opacity duration-300 group-hover:bg-ink/20 group-hover:opacity-100">
            <CirclePlay className="size-8 text-neon" />
          </span>
        )}
      </div>
      <p className="truncate px-2.5 py-2 text-xs font-medium">{clip.title}</p>
    </button>
  );
}

export function Videos({ clips }: { clips: Array<VideoClip> }): ReactElement | null {
  const [activeIndex, setActiveIndex] = useState(0);
  const [playing, setPlaying] = useState(false);

  if (clips.length === 0) {
    return null;
  }

  const active = clips[activeIndex] ?? clips[0];
  if (active === undefined) {
    return null;
  }

  function pick(index: number): void {
    setActiveIndex(index);
    setPlaying(true);
  }

  return (
    <section id="videos" className="scroll-mt-24">
      <Reveal>
        <SectionHead
          index="04 / ARCHIVE"
          title="תיעודים מאירועים שלנו"
          subtitle="הכי טוב פשוט לראות ולשמוע"
        />
      </Reveal>

      <Reveal delay={80}>
        <div className="mt-8">
          <Stage
            clip={active}
            playing={playing}
            onPlay={() => {
              setPlaying(true);
            }}
          />
          <div className="mt-3 flex items-center justify-between gap-3">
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
        </div>
      </Reveal>

      <Reveal delay={140}>
        <div className="filmstrip mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-3">
          {clips.map((clip, i) => (
            <FilmstripItem
              key={clip.id}
              clip={clip}
              index={i}
              active={i === activeIndex}
              onPick={() => {
                pick(i);
              }}
            />
          ))}
        </div>
      </Reveal>
    </section>
  );
}
