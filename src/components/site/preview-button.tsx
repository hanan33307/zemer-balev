import { Eye, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ReactElement, ReactNode } from "react";

function PreviewDialog({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}): ReactElement {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-label={title}
      className="m-auto h-[92vh] max-h-none w-[96vw] max-w-none overflow-y-auto rounded-3xl border border-neon/40 bg-background p-0 text-foreground backdrop:bg-black/70"
    >
      <div className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-border bg-card px-4 py-3">
        <h2 className="font-display text-lg font-bold">{title}</h2>
        <button
          type="button"
          onClick={() => {
            dialog.current?.close();
          }}
          className="inline-flex h-10 items-center gap-2 rounded-full border border-border px-4 text-sm font-medium"
        >
          <X className="size-4" />
          סגירה
        </button>
      </div>
      {/* Shown fully at once: the scroll-in effect of the public site only gets in the way here. */}
      <div className="[&_.reveal]:!transform-none [&_.reveal]:!opacity-100">{children}</div>
    </dialog>
  );
}

// Opens a window that shows how the content will look, built from whatever is typed right now.
export function PreviewButton({
  title,
  label = "תצוגה מקדימה",
  className = "inline-flex h-11 items-center gap-2 rounded-xl border border-neon/60 px-5 font-medium text-primary",
  children,
}: {
  title: string;
  label?: string;
  className?: string;
  children: ReactNode;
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
        <Eye className="size-4" />
        {label}
      </button>
      {open && (
        <PreviewDialog
          title={title}
          onClose={() => {
            setOpen(false);
          }}
        >
          {children}
        </PreviewDialog>
      )}
    </>
  );
}
