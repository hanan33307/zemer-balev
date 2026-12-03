import { useDesign } from "@/components/site/design-context";
import { Copy, Download, Image as ImageIcon, Link, Share2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ReactElement } from "react";

import type { ShowEvent } from "@/lib/events";
import type { Design } from "@/lib/design";
import { drawEventImage, shareText } from "@/lib/share-image";
import { SITE } from "@/lib/site";

const FILE_NAME = "event.png";
const ACTION =
  "inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold transition-colors hover:border-neon/60 hover:text-primary disabled:opacity-50";

function ShareDialog({ event, onClose }: { event: ShowEvent; onClose: () => void }): ReactElement {
  const design: Design = useDesign();
  const t = design.texts;
  const dialog = useRef<HTMLDialogElement>(null);
  const [image, setImage] = useState<{ blob: Blob; url: string } | null>(null);
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    dialog.current?.showModal();
    setText(shareText(event, SITE.url, design));
    let url = "";
    let closed = false;
    void drawEventImage(event, design).then(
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
  }, [event, design]);

  // The picture is already drawn, so the clipboard is written straight from the click.
  async function copyImage(withLink: boolean): Promise<void> {
    if (image === null) {
      return;
    }
    const picture = { "image/png": image.blob };
    const parts = withLink
      ? { ...picture, "text/plain": new Blob([SITE.url], { type: "text/plain" }) }
      : picture;
    try {
      await globalThis.navigator.clipboard.write([new ClipboardItem(parts)]);
      setNote(
        withLink
          ? "התמונה והקישור הועתקו. יש תוכנות שמדביקות רק את התמונה, וכתובת האתר כתובה גם עליה."
          : "התמונה הועתקה. אפשר להדביק.",
      );
    } catch {
      setBlocked(true);
      setNote("בדפדפן הזה אי אפשר להעתיק תמונה. אפשר להוריד אותה בכפתור שלמטה.");
    }
  }

  function copyPlain(value: string, done: string, failed: string): void {
    void globalThis.navigator.clipboard.writeText(value).then(
      () => {
        setNote(done);
        return null;
      },
      () => {
        setNote(failed);
        return null;
      },
    );
  }

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-label={t["share.title"]}
      className="dark m-auto max-h-[92vh] w-[min(30rem,94vw)] overflow-y-auto rounded-3xl border border-neon/30 bg-card p-5 text-foreground backdrop:bg-black/70"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-bold">{t["share.title"]}</h2>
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
            void copyImage(true);
          }}
          className="col-span-2 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-4 font-semibold text-primary-foreground disabled:opacity-50"
        >
          <Link className="size-5" />
          העתקת תמונה עם קישור לאתר
        </button>
        <button
          type="button"
          disabled={image === null}
          onClick={() => {
            void copyImage(false);
          }}
          className={ACTION}
        >
          <ImageIcon className="size-4" />
          העתקת תמונה
        </button>
        <button
          type="button"
          onClick={() => {
            copyPlain(
              text,
              "הטקסט הועתק. אפשר להדביק בקבוצה, בצ'אט או במייל.",
              "ההעתקה נחסמה. אפשר לסמן את הטקסט ולהעתיק ידנית.",
            );
          }}
          className={ACTION}
        >
          <Copy className="size-4" />
          העתקת טקסט
        </button>
        <button
          type="button"
          onClick={() => {
            copyPlain(SITE.url, "הקישור הועתק.", `ההעתקה נחסמה. הקישור: ${SITE.url}`);
          }}
          className={`col-span-2 ${ACTION}`}
        >
          <Link className="size-4" />
          העתקת קישור
        </button>
        {blocked && image !== null && (
          <a href={image.url} download={FILE_NAME} className={`col-span-2 ${ACTION}`}>
            <Download className="size-4" />
            הורדת התמונה
          </a>
        )}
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
  const t = useDesign().texts;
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
        {t["event.share"]}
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
