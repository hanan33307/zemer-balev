import { CirclePlay, ExternalLink } from "lucide-react";
import { useState } from "react";
import type { ReactElement } from "react";

import { WaveRule } from "@/components/site/stage-decor";
import { youtubeEmbedUrl, youtubeThumbUrl, youtubeWatchUrl } from "@/lib/content";
import type { VideoClip } from "@/lib/content";

const FIRST_BATCH = 6;

function VideoCard({ clip }: { clip: VideoClip }): ReactElement {
  const [playing, setPlaying] = useState(false);

  if (playing) {
    return (
      <div className="overflow-hidden rounded-3xl bg-ink shadow-md">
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
    <div className="group overflow-hidden rounded-3xl bg-card shadow-sm transition-shadow hover:shadow-lg">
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
          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute inset-0 flex items-center justify-center bg-ink/35 transition-colors group-hover:bg-ink/20">
          <span className="flex size-14 items-center justify-center rounded-full bg-gold text-ink shadow-lg transition-transform group-hover:scale-110">
            <CirclePlay className="size-8" />
          </span>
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
      <div className="text-center">
        <h2 className="font-display text-3xl font-bold sm:text-4xl">תיעודים מאירועים שלנו</h2>
        <p className="mt-2 text-muted-foreground">הכי טוב פשוט לראות ולשמוע</p>
        <WaveRule className="mx-auto mt-5 max-w-xs" />
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((clip) => (
          <VideoCard key={clip.id} clip={clip} />
        ))}
      </div>

      {hidden > 0 && (
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => {
              setShowAll(true);
            }}
            className="inline-flex h-12 items-center rounded-full border border-border px-7 font-semibold transition-colors hover:border-gold/60 hover:text-primary"
          >
            {`לעוד ${String(hidden)} סרטונים`}
          </button>
        </div>
      )}
    </section>
  );
}
