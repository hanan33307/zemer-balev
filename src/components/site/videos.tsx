import { CirclePlay, ExternalLink } from "lucide-react";
import { useState } from "react";
import type { ReactElement } from "react";

import { Reveal, SectionHead } from "@/components/site/stage-decor";
import { youtubeEmbedUrl, youtubeThumbUrl, youtubeWatchUrl } from "@/lib/content";
import type { VideoClip } from "@/lib/content";

const FIRST_BATCH = 6;

function VideoCard({ clip, index }: { clip: VideoClip; index: number }): ReactElement {
  const [playing, setPlaying] = useState(false);

  if (playing) {
    return (
      <div className="signal-ring overflow-hidden rounded-3xl bg-ink">
        <div className="relative aspect-video">
          <iframe
            src={youtubeEmbedUrl(clip.youtubeId)}
            title={clip.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 size-full border-0"
          />
        </div>
        <p className="px-4 py-3 text-sm font-medium text-hero-foreground">{clip.title}</p>
      </div>
    );
  }

  return (
    <div className="group overflow-hidden rounded-3xl border border-border bg-card transition-all duration-300 hover:-translate-y-1.5 hover:border-neon/60 hover:shadow-[0_20px_50px_-20px_color-mix(in_oklch,var(--neon)_45%,transparent)]">
      <button
        type="button"
        onClick={() => {
          setPlaying(true);
        }}
        aria-label={`נגן את ${clip.title}`}
        className="relative block aspect-video w-full overflow-hidden bg-ink"
      >
        <img
          src={youtubeThumbUrl(clip.youtubeId)}
          alt=""
          loading="lazy"
          className="size-full object-cover opacity-80 transition-all duration-500 group-hover:scale-105 group-hover:opacity-100"
        />
        <span className="absolute inset-0 flex items-center justify-center bg-ink/40 transition-colors duration-300 group-hover:bg-ink/15">
          <span className="neon-glow flex size-14 items-center justify-center rounded-full bg-neon text-ink transition-transform duration-300 group-hover:scale-110">
            <CirclePlay className="size-8" />
          </span>
        </span>
        <span className="mono-nums absolute top-3 right-3 rounded-md bg-ink/70 px-2 py-0.5 text-[11px] text-neon">
          {String(index + 1).padStart(2, "0")}
        </span>
      </button>
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <p className="min-w-0 truncate text-sm font-medium">{clip.title}</p>
        <a
          href={youtubeWatchUrl(clip.youtubeId)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`צפייה ב-${clip.title} ביוטיוב`}
          className="shrink-0 text-muted-foreground transition-colors hover:text-primary"
        >
          <ExternalLink className="size-5" />
        </a>
      </div>
    </div>
  );
}

export function Videos({ clips }: { clips: Array<VideoClip> }): ReactElement | null {
  const [showAll, setShowAll] = useState(false);

  if (clips.length === 0) {
    return null;
  }

  const shown = showAll ? clips : clips.slice(0, FIRST_BATCH);
  const hidden = clips.length - shown.length;

  return (
    <section id="videos" className="scroll-mt-24">
      <Reveal>
        <SectionHead
          index="04 / ARCHIVE"
          title="תיעודים מאירועים שלנו"
          subtitle="הכי טוב פשוט לראות ולשמוע"
        />
      </Reveal>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((clip, i) => (
          <Reveal key={clip.id} delay={(i % 3) * 90}>
            <VideoCard clip={clip} index={i} />
          </Reveal>
        ))}
      </div>

      {hidden > 0 && (
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => {
              setShowAll(true);
            }}
            className="inline-flex h-12 items-center rounded-full border border-border px-7 font-semibold transition-all hover:border-neon/60 hover:text-primary"
          >
            {`לעוד ${String(hidden)} סרטונים`}
          </button>
        </div>
      )}
    </section>
  );
}
