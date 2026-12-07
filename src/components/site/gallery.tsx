import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ReactElement } from "react";

import { useTexts } from "@/components/site/design-context";
import { Reveal, SectionHead } from "@/components/site/stage-decor";
import { photoUrl } from "@/lib/gallery";
import type { Photo } from "@/lib/gallery";

const FIRST = 12;

// One photo, large, over the page. Arrows and the keyboard move between photos.
function Viewer({
  photos,
  at,
  onMove,
  onClose,
}: {
  photos: Array<Photo>;
  at: number;
  onMove: (to: number) => void;
  onClose: () => void;
}): ReactElement | null {
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const photo = photos[at];
  const count = photos.length;

  useEffect(() => {
    closeRef.current?.focus();
    const { body } = globalThis.document;
    const overflow = body.style.overflow;
    body.style.overflow = "hidden";
    return () => {
      body.style.overflow = overflow;
    };
  }, []);

  useEffect(() => {
    function onKey(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        onClose();
      } else if (event.key === "ArrowLeft") {
        onMove((at + 1) % count);
      } else if (event.key === "ArrowRight") {
        onMove((at - 1 + count) % count);
      }
    }
    globalThis.addEventListener("keydown", onKey);
    return () => {
      globalThis.removeEventListener("keydown", onKey);
    };
  }, [at, count, onClose, onMove]);

  if (photo === undefined) {
    return null;
  }
  const label =
    photo.caption.length > 0 ? photo.caption : `תמונה ${String(at + 1)} מתוך ${String(count)}`;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-black/90 p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <button
        ref={closeRef}
        type="button"
        aria-label="סגירה"
        onClick={onClose}
        className="absolute top-4 left-4 inline-flex size-11 items-center justify-center rounded-full bg-white/15 text-white"
      >
        <X className="size-6" />
      </button>
      <img
        src={photoUrl(photo.id)}
        alt={photo.caption}
        className="max-h-[78vh] max-w-full rounded-xl object-contain"
      />
      {photo.caption.length > 0 && (
        <p className="mt-3 max-w-2xl text-center text-white">{photo.caption}</p>
      )}
      {count > 1 && (
        <div className="mt-4 flex items-center gap-4 text-white">
          <button
            type="button"
            aria-label="התמונה הקודמת"
            onClick={() => {
              onMove((at - 1 + count) % count);
            }}
            className="inline-flex size-11 items-center justify-center rounded-full bg-white/15"
          >
            <ChevronRight className="size-6" />
          </button>
          <span className="mono-nums text-sm" dir="ltr">
            {at + 1} / {count}
          </span>
          <button
            type="button"
            aria-label="התמונה הבאה"
            onClick={() => {
              onMove((at + 1) % count);
            }}
            className="inline-flex size-11 items-center justify-center rounded-full bg-white/15"
          >
            <ChevronLeft className="size-6" />
          </button>
        </div>
      )}
    </div>
  );
}

// Photos from past events, for everyone who does not watch the videos.
export function Gallery({ photos }: { photos: Array<Photo> }): ReactElement | null {
  const t = useTexts();
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  // The small photos, so closing the large view puts the keyboard back where it was.
  const tiles = useRef<Array<HTMLButtonElement | null>>([]);
  if (photos.length === 0) {
    return null;
  }
  const shown = all ? photos : photos.slice(0, FIRST);
  return (
    <section id="gallery" className="scroll-mt-24">
      <Reveal>
        <SectionHead
          index={t["gallery.label"]}
          title={t["gallery.title"]}
          subtitle={t["gallery.subtitle"]}
        />
      </Reveal>

      <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {shown.map((photo, index) => (
          <li key={photo.id}>
            <button
              ref={(element) => {
                tiles.current[index] = element;
              }}
              type="button"
              onClick={() => {
                setOpen(index);
              }}
              aria-label={photo.caption.length > 0 ? photo.caption : "הגדלת התמונה"}
              className="relative block aspect-square w-full overflow-hidden rounded-2xl border border-border bg-card transition-transform duration-300 hover:-translate-y-1 hover:border-neon/60"
            >
              <img
                src={photoUrl(photo.id)}
                alt={photo.caption}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 size-full object-cover"
              />
            </button>
          </li>
        ))}
      </ul>

      {!all && photos.length > FIRST && (
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => {
              setAll(true);
            }}
            className="inline-flex h-11 items-center rounded-full border border-border bg-card px-6 text-sm font-semibold"
          >
            {t["gallery.more"]}
          </button>
        </div>
      )}

      {open !== null && (
        <Viewer
          photos={photos}
          at={open}
          onMove={setOpen}
          onClose={() => {
            tiles.current[open]?.focus();
            setOpen(null);
          }}
        />
      )}
    </section>
  );
}
