import { useDesign } from "@/components/site/design-context";
import { Copy, Download, Image as ImageIcon, Link, Share2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ReactElement } from "react";

import { Button } from "@/components/ui/button";
import type { ShowEvent } from "@/lib/events";
import type { Design } from "@/lib/design";
import { drawEventImage, shareText } from "@/lib/share-image";
import { eventLink } from "@/lib/event-page";

const FILE_NAME = "event.png";
const ACTION =
  "inline-flex min-h-12 min-w-0 whitespace-normal py-2 items-center justify-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold transition-colors hover:border-neon/60 hover:bg-primary/10 hover:text-primary disabled:opacity-50";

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
    setText(shareText(event, eventLink(event.id), design));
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
      ? { ...picture, "text/plain": new Blob([eventLink(event.id)], { type: "text/plain" }) }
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
      className="dark m-auto max-h-[92vh] w-[min(30rem,94vw)] overflow-y-auto rounded-3xl border border-neon/30 bg-card p-4 sm:p-5 text-foreground backdrop:bg-ink/70"
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <h2 className="font-display text-xl font-bold">{t["share.title"]}</h2>
        <Button
          type="button"
          aria-label="סגירה"
          onClick={() => {
            dialog.current?.close();
          }}
          variant="ghost"
          size="icon"
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-border"
        >
          <X className="size-5" />
        </Button>
      </div>

      {image === null ? (
        <p className="mt-4 text-center text-sm text-muted-foreground">מכין את התמונה…</p>
      ) : (
        <img
          src={image.url}
          alt={`הזמנה: ${event.title}`}
          className="mx-auto mt-4 max-h-[45vh] max-w-full w-auto rounded-2xl"
        />
      )}

      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <Button
          type="button"
          disabled={image === null}
          onClick={() => {
            void copyImage(true);
          }}
          className="sm:col-span-2 inline-flex min-h-12 min-w-0 whitespace-normal py-2 items-center justify-center gap-2 rounded-xl bg-primary px-4 font-semibold text-primary-foreground disabled:opacity-50"
        >
          <Link className="size-5" />
          העתקת תמונה עם קישור לאירוע
        </Button>
        <Button
          type="button"
          disabled={image === null}
          onClick={() => {
            void copyImage(false);
          }}
          variant="outline"
          className={ACTION}
        >
          <ImageIcon className="size-4" />
          העתקת תמונה
        </Button>
        <Button
          type="button"
          onClick={() => {
            copyPlain(
              text,
              "הטקסט הועתק. אפשר להדביק בקבוצה, בצ'אט או במייל.",
              "ההעתקה נחסמה. אפשר לסמן את הטקסט ולהעתיק ידנית.",
            );
          }}
          variant="outline"
          className={ACTION}
        >
          <Copy className="size-4" />
          העתקת טקסט
        </Button>
        <Button
          type="button"
          onClick={() => {
            const link = eventLink(event.id);
            copyPlain(link, "הקישור הועתק.", `ההעתקה נחסמה. הקישור: ${link}`);
          }}
          variant="outline"
          className={`sm:col-span-2 ${ACTION}`}
        >
          <Link className="size-4" />
          העתקת קישור
        </Button>
        {blocked && image !== null && (
          <Button asChild variant="outline" className={`sm:col-span-2 ${ACTION}`}>
            <a href={image.url} download={FILE_NAME}>
              <Download className="size-4" />
              הורדת התמונה
            </a>
          </Button>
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
      <Button
        type="button"
        onClick={() => {
          setOpen(true);
        }}
        variant="ghost"
        className={className}
      >
        <Share2 className="size-5" />
        {t["event.share"]}
      </Button>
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
