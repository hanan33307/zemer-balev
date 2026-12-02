import { Copy, Download, Mail, MessageCircle, Share2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ReactElement } from "react";

import type { ShowEvent } from "@/lib/events";
import { drawEventImage, shareText } from "@/lib/share-image";

const FILE_NAME = "event.png";
const ACTION =
  "inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold transition-colors hover:border-neon/60 hover:text-primary disabled:opacity-50";

function ShareDialog({ event, onClose }: { event: ShowEvent; onClose: () => void }): ReactElement {
  const dialog = useRef<HTMLDialogElement>(null);
  const [image, setImage] = useState<{ blob: Blob; url: string } | null>(null);
  const [text, setText] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    dialog.current?.showModal();
    const siteUrl = `${globalThis.location.origin}/`;
    setText(shareText(event, siteUrl));
    let url = "";
    let closed = false;
    void drawEventImage(event, siteUrl).then(
      (blob) => {
        if (blob !== null && !closed) {
          url = URL.createObjectURL(blob);
          setImage({ blob, url });
        }
        return null;
      },
      () => null,
    );
    return () => {
      closed = true;
      if (url.length > 0) {
        URL.revokeObjectURL(url);
      }
    };
  }, [event]);

  // The image is already drawn, so the phone's share sheet opens straight from the click.
  async function shareImage(): Promise<void> {
    if (image === null) {
      return;
    }
    const data = { files: [new File([image.blob], FILE_NAME, { type: "image/png" })], text };
    try {
      if (!globalThis.navigator.canShare(data)) {
        throw new Error("cannot share files");
      }
      await globalThis.navigator.share(data);
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setNote("בדפדפן הזה אי אפשר לשתף תמונה ישירות. הורידו את התמונה והעתיקו את הטקסט.");
      }
    }
  }

  function copyText(): void {
    void globalThis.navigator.clipboard.writeText(text).then(
      () => {
        setNote("הטקסט הועתק. אפשר להדביק בקבוצה, בצ'אט או במייל.");
        return null;
      },
      () => {
        setNote("ההעתקה נחסמה. אפשר לסמן את הטקסט ולהעתיק ידנית.");
        return null;
      },
    );
  }

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-label="שיתוף האירוע"
      className="dark m-auto max-h-[92vh] w-[min(30rem,94vw)] overflow-y-auto rounded-3xl border border-neon/30 bg-card p-5 text-foreground backdrop:bg-black/70"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-bold">שיתוף האירוע</h2>
        <button
          type="button"
          aria-label="סגירה"
          onClick={() => {
            dialog.current?.close();
          }}
          className="inline-flex size-10 items-center justify-center rounded-full border border-border"
        >
          <X className="size-5" />
        </button>
      </div>

      {image === null ? (
        <p className="mt-4 text-center text-sm text-muted-foreground">מכין את התמונה…</p>
      ) : (
        <img
          src={image.url}
          alt={`הזמנה: ${event.title}`}
          className="mx-auto mt-4 max-h-[45vh] w-auto rounded-2xl"
        />
      )}

      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          disabled={image === null}
          onClick={() => {
            void shareImage();
          }}
          className="col-span-2 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-4 font-semibold text-primary-foreground disabled:opacity-50"
        >
          <Share2 className="size-5" />
          שיתוף תמונה וטקסט
        </button>
        {image !== null && (
          <a href={image.url} download={FILE_NAME} className={ACTION}>
            <Download className="size-4" />
            הורדת התמונה
          </a>
        )}
        <button type="button" onClick={copyText} className={ACTION}>
          <Copy className="size-4" />
          העתקת הטקסט
        </button>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(text)}`}
          target="_blank"
          rel="noopener noreferrer"
          className={ACTION}
        >
          <MessageCircle className="size-4" />
          טקסט לוואטסאפ
        </a>
        <a
          href={`mailto:?subject=${encodeURIComponent(event.title)}&body=${encodeURIComponent(text)}`}
          className={ACTION}
        >
          <Mail className="size-4" />
          טקסט למייל
        </a>
      </div>

      {note.length > 0 && (
        <p role="status" className="mt-3 rounded-xl bg-primary/10 px-4 py-3 text-sm text-primary">
          {note}
        </p>
      )}

      <p className="mt-3 whitespace-pre-wrap rounded-xl bg-background p-3 text-sm leading-relaxed">
        {text}
      </p>
    </dialog>
  );
}

export function ShareEvent({
  event,
  className,
}: {
  event: ShowEvent;
  className: string;
}): ReactElement {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
        }}
        className={className}
      >
        <Share2 className="size-5" />
        שיתוף האירוע
      </button>
      {open && (
        <ShareDialog
          event={event}
          onClose={() => {
            setOpen(false);
          }}
        />
      )}
    </>
  );
}
