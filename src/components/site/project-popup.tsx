import { Info, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ReactElement } from "react";

import { ProjectCard } from "@/components/site/project-block";
import { popupVersion } from "@/lib/project";
import type { Project } from "@/lib/project";

const KEY = "project-popup-seen";

// Storage can be switched off (private browsing); then the window simply shows every time.
function seen(project: Project): boolean {
  try {
    const store =
      project.popupRepeat === "visit" ? globalThis.sessionStorage : globalThis.localStorage;
    return store.getItem(KEY) === popupVersion(project);
  } catch {
    return false;
  }
}

function remember(project: Project): void {
  try {
    const store =
      project.popupRepeat === "visit" ? globalThis.sessionStorage : globalThis.localStorage;
    store.setItem(KEY, popupVersion(project));
  } catch {
    // Nothing to keep; it will show again next time.
  }
}

// The explanation as a window that opens by itself a few seconds after the visitor arrives.
export function ProjectPopup({ project }: { project: Project }): ReactElement | null {
  const [open, setOpen] = useState(false);
  // Opened with the floating button: the visitor asked for it, so it is not counted as shown.
  const [asked, setAsked] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const wanted = project.popup && (project.popupRepeat === "always" || !seen(project));
    const timer = wanted
      ? globalThis.setTimeout(() => {
          setOpen(true);
        }, project.popupDelay * 1000)
      : null;
    return () => {
      if (timer !== null) {
        globalThis.clearTimeout(timer);
      }
    };
  }, [project]);

  useEffect(() => {
    if (open) {
      dialog.current?.showModal();
      if (!asked) {
        remember(project);
      }
    }
  }, [open, asked, project]);

  const launcher = project.floatButton ? (
    <button
      type="button"
      onClick={() => {
        setAsked(true);
        setOpen(true);
      }}
      className="fixed bottom-4 right-4 z-40 inline-flex min-h-11 max-w-[60vw] items-center gap-2 rounded-full bg-primary px-4 text-sm font-bold sm:min-h-12 sm:px-5 sm:text-base text-primary-foreground shadow-lg transition-transform hover:scale-105"
    >
      <Info className="size-5 shrink-0" />
      <span className="min-w-0 truncate">{project.floatLabel}</span>
    </button>
  ) : null;

  if (!open) {
    return launcher;
  }

  function close(): void {
    dialog.current?.close();
  }

  return (
    <>
      {launcher}
      <dialog
        ref={dialog}
        aria-label={project.title.length > 0 ? project.title : "על הפרויקט"}
        onClose={() => {
          setOpen(false);
          setAsked(false);
        }}
        onClick={(event) => {
          // A click on the dark area around the window closes it.
          if (event.target === dialog.current) {
            close();
          }
        }}
        className="m-auto max-h-[92vh] w-[94vw] max-w-3xl overflow-y-auto rounded-3xl border border-border bg-background p-0 text-foreground backdrop:bg-black/70"
      >
        <div className="px-3 pb-4 sm:px-4">
          <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-background py-2 ps-2">
            <p className="min-w-0 truncate text-sm font-semibold text-muted-foreground">
              {project.floatLabel}
            </p>
            <button
              type="button"
              onClick={close}
              aria-label="סגירה"
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-card"
            >
              <X className="size-5" />
            </button>
          </div>
          <ProjectCard project={project} onButton={close} />
          <button
            type="button"
            onClick={close}
            className="mx-auto mt-4 flex h-12 items-center rounded-full border border-border bg-card px-8 font-bold"
          >
            המשך לאתר
          </button>
        </div>
      </dialog>
    </>
  );
}
