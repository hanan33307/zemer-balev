import { Accessibility, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ReactElement } from "react";
import { z } from "zod";

const STORAGE_KEY = "zb-accessibility";

const settingsSchema = z.object({
  textSize: z.number().int().min(0).max(3),
  contrast: z.boolean(),
  gray: z.boolean(),
  links: z.boolean(),
  font: z.boolean(),
  still: z.boolean(),
});

type Settings = z.infer<typeof settingsSchema>;
type Toggle = "contrast" | "gray" | "links" | "font" | "still";

const DEFAULTS: Settings = {
  textSize: 0,
  contrast: false,
  gray: false,
  links: false,
  font: false,
  still: false,
};

const TOGGLES: Array<{ key: Toggle; label: string }> = [
  { key: "contrast", label: "ניגודיות גבוהה" },
  { key: "gray", label: "גווני אפור" },
  { key: "links", label: "הדגשת קישורים" },
  { key: "font", label: "גופן קריא" },
  { key: "still", label: "עצירת אנימציות" },
];

const SIZE_LABELS = ["רגיל", "גדול", "גדול מאוד", "ענק"];

function readSettings(): Settings {
  try {
    const stored = globalThis.localStorage.getItem(STORAGE_KEY);
    if (stored === null) {
      return DEFAULTS;
    }
    const parsed = settingsSchema.safeParse(JSON.parse(stored));
    return parsed.success ? parsed.data : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}

function applySettings(settings: Settings): void {
  const { classList } = globalThis.document.documentElement;
  for (const level of [1, 2, 3]) {
    classList.toggle(`a11y-text-${String(level)}`, settings.textSize === level);
  }
  for (const { key } of TOGGLES) {
    classList.toggle(`a11y-${key}`, settings[key]);
  }
}

export function AccessibilityMenu(): ReactElement {
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState<Settings | null>(null);
  const opener = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setSettings(readSettings());
  }, []);

  useEffect(() => {
    if (settings !== null) {
      applySettings(settings);
      try {
        globalThis.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      } catch {
        // Private browsing may block storage; the choice still applies to this visit.
      }
    }
  }, [settings]);

  useEffect(() => {
    function onKey(event: KeyboardEvent): void {
      if (event.key === "Escape" && open) {
        setOpen(false);
        opener.current?.focus();
      }
    }
    globalThis.addEventListener("keydown", onKey);
    return () => {
      globalThis.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const current = settings ?? DEFAULTS;

  function change(patch: Partial<Settings>): void {
    setSettings({ ...current, ...patch });
  }

  return (
    <div className="dark fixed bottom-4 left-4 z-50 text-foreground">
      {open && (
        <div
          id="accessibility-panel"
          role="dialog"
          aria-label="תפריט נגישות"
          className="absolute bottom-16 left-0 max-h-[70vh] w-72 overflow-y-auto rounded-2xl border border-border bg-card p-4 shadow-2xl"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">נגישות</h2>
            <button
              type="button"
              aria-label="סגירת תפריט הנגישות"
              onClick={() => {
                setOpen(false);
                opener.current?.focus();
              }}
              className="inline-flex size-10 items-center justify-center rounded-full border border-border"
            >
              <X className="size-5" />
            </button>
          </div>

          <p className="mt-3 text-sm" aria-live="polite">
            {`גודל טקסט: ${SIZE_LABELS[current.textSize] ?? ""}`}
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={current.textSize >= 3}
              onClick={() => {
                change({ textSize: current.textSize + 1 });
              }}
              className="h-11 rounded-xl border border-border font-medium disabled:opacity-50"
            >
              הגדלת טקסט
            </button>
            <button
              type="button"
              disabled={current.textSize <= 0}
              onClick={() => {
                change({ textSize: current.textSize - 1 });
              }}
              className="h-11 rounded-xl border border-border font-medium disabled:opacity-50"
            >
              הקטנת טקסט
            </button>
          </div>

          <div className="mt-2 grid gap-2">
            {TOGGLES.map((item) => (
              <button
                key={item.key}
                type="button"
                aria-pressed={current[item.key]}
                onClick={() => {
                  change({ [item.key]: !current[item.key] });
                }}
                className={
                  current[item.key]
                    ? "h-11 rounded-xl bg-primary font-semibold text-primary-foreground"
                    : "h-11 rounded-xl border border-border font-medium"
                }
              >
                {current[item.key] ? `✓ ${item.label}` : item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setSettings(DEFAULTS);
              }}
              className="h-11 rounded-xl bg-secondary font-medium"
            >
              איפוס הגדרות
            </button>
            <a href="/accessibility" className="py-2 text-center text-sm underline">
              הצהרת נגישות
            </a>
          </div>
        </div>
      )}

      <button
        ref={opener}
        type="button"
        aria-label="פתיחת תפריט נגישות"
        aria-expanded={open}
        aria-controls="accessibility-panel"
        onClick={() => {
          setOpen((value) => !value);
        }}
        className="inline-flex size-14 items-center justify-center rounded-full border-2 border-white bg-[#1d4ed8] text-white shadow-xl"
      >
        <Accessibility className="size-8" />
      </button>
    </div>
  );
}
