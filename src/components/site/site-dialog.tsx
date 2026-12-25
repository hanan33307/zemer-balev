import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import type { ReactElement, ReactNode } from "react";

// A dark window over the page: closes with the button, with Escape or with a click around it.
export function SiteDialog({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}): ReactElement {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label={title}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialog.current) {
          dialog.current?.close();
        }
      }}
      className="dark m-auto max-h-[92vh] w-[94vw] max-w-md overflow-x-hidden overflow-y-auto rounded-3xl border border-neon/30 bg-card p-0 text-foreground backdrop:bg-black/70"
    >
      <div className="p-4 sm:p-5">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <h2 className="font-display text-xl font-bold">{title}</h2>
          <button
            type="button"
            aria-label="סגירה"
            onClick={() => {
              dialog.current?.close();
            }}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-border"
          >
            <X className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
