import { Plus, RotateCcw, Save, Trash2, Upload } from "lucide-react";
import { useState } from "react";
import type { ReactElement } from "react";

import { AccentPicker } from "@/components/site/accent-picker";
import { PreviewButton } from "@/components/site/preview-button";
import { ProjectBlock } from "@/components/site/project-block";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveProject } from "@/lib/api";
import { photoUrl } from "@/lib/gallery";
import { photoToDataUrl } from "@/lib/image-file";
import { MAX_STEPS, projectInputSchema } from "@/lib/project";
import type { Project } from "@/lib/project";

const LOOKS: Array<{ id: Project["look"]; label: string; swatch: string }> = [
  { id: "plain", label: "רגיל", swatch: "border-neon/60 bg-card" },
  { id: "dark", label: "כהה", swatch: "border-neon/60 bg-ink" },
  { id: "bold", label: "בולט", swatch: "border-transparent bg-primary" },
  {
    id: "color",
    label: "צבע משלכם",
    swatch: "border-transparent bg-gradient-to-br from-amber-400 to-pink-400",
  },
];

const SMALL =
  "inline-flex h-10 items-center gap-1.5 rounded-xl border border-border px-3 text-sm disabled:opacity-40";

// Says where visitors will actually meet the explanation.
function savedText(project: Project): string {
  if (!project.on) {
    return "נשמר. ההסבר כבוי ולא מוצג באתר.";
  }
  const places = [
    project.inPage ? "בתוך דף הבית" : "",
    project.floatButton ? "בכפתור צף" : "",
    project.popup ? "בחלון שקופץ בכניסה" : "",
  ].filter((place) => place.length > 0);
  return places.length === 0
    ? "נשמר, אבל לא נבחר איפה להציג את ההסבר, ולכן הוא לא מופיע באתר."
    : `נשמר. ההסבר מוצג ${places.join(", ")}.`;
}

// The explanation of the project at the top of the home page: text, steps, picture, button.
export function ProjectPanel({
  saved,
  onSaved,
}: {
  saved: Project;
  onSaved: () => void;
}): ReactElement {
  const [draft, setDraft] = useState<Project>(saved);
  // A picture chosen from the computer, not saved yet.
  const [picture, setPicture] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  function change(next: Partial<Project>): void {
    setDraft((before) => ({ ...before, ...next }));
    setMessage("");
  }

  function setStep(index: number, value: string): void {
    change({ steps: draft.steps.map((step, at) => (at === index ? value : step)) });
  }

  const shownImage =
    picture.length > 0 ? picture : draft.image.length > 0 ? photoUrl(draft.image) : "";

  async function save(): Promise<void> {
    setError("");
    setMessage("");
    const { image, ...fields } = draft;
    const parsed = projectInputSchema.safeParse({
      ...fields,
      steps: fields.steps.filter((step) => step.trim().length > 0),
      keepImage: image.length > 0 && picture.length === 0,
      picture,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "נא לבדוק את הפרטים");
      return;
    }
    setBusy(true);
    const result = await saveProject({ data: parsed.data });
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setPicture("");
    setMessage(savedText(draft));
    onSaved();
  }

  return (
    <div className="grid gap-4 rounded-3xl border border-border bg-card p-5">
      <div>
        <h3 className="font-display text-lg font-bold">הסבר על הפרויקט</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          כאן כותבים לגולשים במה מדובר, ובוחרים איפה ההסבר יופיע. את התאריכים והפרטים של כל מפגש
          ממלאים ב"אירועים ופרויקטים".
        </p>
      </div>

      <label className="flex items-center gap-2 font-semibold">
        <input
          type="checkbox"
          checked={draft.on}
          onChange={(event) => {
            change({ on: event.target.checked });
          }}
          className="size-4"
        />
        מוצג באתר
      </label>

      <div className="grid gap-1.5">
        <Label htmlFor="prj-title">כותרת</Label>
        <Input
          id="prj-title"
          value={draft.title}
          maxLength={100}
          onChange={(event) => {
            change({ title: event.target.value });
          }}
          className="h-11 bg-background"
        />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="prj-text">טקסט</Label>
        <Textarea
          id="prj-text"
          value={draft.text}
          maxLength={1200}
          rows={6}
          onChange={(event) => {
            change({ text: event.target.value });
          }}
          className="bg-background"
        />
      </div>

      <div className="grid gap-2 rounded-2xl border border-border p-3">
        <p className="font-semibold">איך זה עובד (לא חובה, עד {MAX_STEPS} שורות קצרות)</p>
        {draft.steps.map((step, index) => (
          <div key={String(index)} className="flex items-center gap-2">
            <span className="mono-nums w-6 text-center font-bold">{index + 1}</span>
            <Input
              aria-label={`שורה ${String(index + 1)}`}
              value={step}
              maxLength={120}
              onChange={(event) => {
                setStep(index, event.target.value);
              }}
              className="h-11 bg-background"
            />
            <button
              type="button"
              aria-label={`מחיקת שורה ${String(index + 1)}`}
              onClick={() => {
                change({ steps: draft.steps.filter((_, at) => at !== index) });
              }}
              className={SMALL}
            >
              <Trash2 className="size-4" />
            </button>
          </div>
        ))}
        {draft.steps.length < MAX_STEPS && (
          <button
            type="button"
            onClick={() => {
              change({ steps: [...draft.steps, ""] });
            }}
            className={`${SMALL} justify-self-start`}
          >
            <Plus className="size-4" />
            הוספת שורה
          </button>
        )}
      </div>

      <div className="grid gap-2 rounded-2xl border border-border p-3">
        <p className="font-semibold">תמונה (לא חובה)</p>
        {shownImage.length > 0 && (
          <img
            src={shownImage}
            alt=""
            className="h-32 w-auto max-w-full justify-self-start rounded-xl bg-secondary object-contain"
          />
        )}
        <div className="flex flex-wrap gap-2">
          <label className={`${SMALL} cursor-pointer`}>
            <Upload className="size-4" />
            בחירת תמונה
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="sr-only"
              onChange={(event) => {
                const input = event.currentTarget;
                const file = input.files?.[0];
                input.value = "";
                if (file === undefined) {
                  return;
                }
                void photoToDataUrl(file).then(
                  (url) => {
                    setPicture(url);
                    setMessage("");
                    return null;
                  },
                  () => {
                    setError("לא הצלחנו לקרוא את התמונה. נסו קובץ JPG או PNG אחר.");
                    return null;
                  },
                );
              }}
            />
          </label>
          {shownImage.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setPicture("");
                change({ image: "" });
              }}
              className={SMALL}
            >
              <Trash2 className="size-4" />
              הסרת התמונה
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <Label htmlFor="prj-button">נוסח הכפתור (לא חובה)</Label>
          <Input
            id="prj-button"
            value={draft.buttonLabel}
            maxLength={40}
            placeholder="הצטרפו לקבוצה"
            onChange={(event) => {
              change({ buttonLabel: event.target.value });
            }}
            className="h-11 bg-background"
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="prj-url">לאן הכפתור מוביל</Label>
          <Input
            id="prj-url"
            dir="ltr"
            value={draft.buttonUrl}
            maxLength={300}
            placeholder="https://..."
            onChange={(event) => {
              change({ buttonUrl: event.target.value });
            }}
            className="h-11 bg-background"
          />
        </div>
      </div>

      <div className="grid gap-3 rounded-2xl border border-border p-3">
        <p className="font-semibold">עיצוב</p>
        <div className="flex flex-wrap gap-2">
          {LOOKS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={draft.look === item.id}
              onClick={() => {
                change({ look: item.id });
              }}
              className={`inline-flex h-11 items-center gap-2 rounded-xl border px-4 text-sm ${
                draft.look === item.id
                  ? "border-primary bg-primary/10 font-semibold"
                  : "border-border"
              }`}
            >
              <span aria-hidden="true" className={`size-5 rounded-full border ${item.swatch}`} />
              {item.label}
            </button>
          ))}
        </div>
        {draft.look === "color" && (
          <AccentPicker
            label="הצבע של ההסבר"
            value={draft.color}
            onChange={(color) => {
              change({ color });
            }}
          />
        )}
      </div>

      <div className="grid gap-3 rounded-2xl border border-border p-3">
        <p className="font-semibold">איפה זה מופיע</p>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={draft.inPage}
            onChange={(event) => {
              change({ inPage: event.target.checked });
            }}
            className="size-4"
          />
          בתוך דף הבית (את המקום בדף משנים ב"עיצוב, טקסטים וסדר")
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={draft.floatButton}
            onChange={(event) => {
              change({ floatButton: event.target.checked });
            }}
            className="size-4"
          />
          כפתור צף בפינת המסך, שפותח את ההסבר בחלון
        </label>
        {draft.floatButton && (
          <div className="grid gap-1.5 sm:max-w-xs">
            <Label htmlFor="prj-float">הכיתוב על הכפתור הצף</Label>
            <Input
              id="prj-float"
              value={draft.floatLabel}
              maxLength={30}
              onChange={(event) => {
                change({ floatLabel: event.target.value });
              }}
              className="h-11 bg-background"
            />
          </div>
        )}
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={draft.popup}
            onChange={(event) => {
              change({ popup: event.target.checked });
            }}
            className="size-4"
          />
          חלון שקופץ לבד בכניסה לאתר
        </label>
        {draft.popup && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="prj-delay">אחרי כמה שניות החלון קופץ</Label>
              <Input
                id="prj-delay"
                type="number"
                min={0}
                max={120}
                value={String(draft.popupDelay)}
                onChange={(event) => {
                  change({
                    popupDelay: Math.max(0, Math.min(120, Math.round(Number(event.target.value)))),
                  });
                }}
                className="h-11 bg-background"
              />
              <p className="text-xs text-muted-foreground">0 = מיד עם הכניסה.</p>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="prj-repeat">כמה פעמים להראות לאותו גולש</Label>
              <select
                id="prj-repeat"
                value={draft.popupRepeat}
                onChange={(event) => {
                  const value = event.target.value;
                  if (value === "once" || value === "visit" || value === "always") {
                    change({ popupRepeat: value });
                  }
                }}
                className="h-11 rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="once">פעם אחת בלבד (עד שתשנו את הטקסט)</option>
                <option value="visit">פעם אחת בכל ביקור באתר</option>
                <option value="always">בכל כניסה לדף הבית</option>
              </select>
            </div>
          </div>
        )}
        {draft.popup && (
          <p className="text-xs text-muted-foreground">
            החלון קופץ רק לגולשים בדף הבית, לא כאן בניהול.
          </p>
        )}
        {!draft.inPage && !draft.floatButton && !draft.popup && (
          <p className="rounded-xl bg-amber-100 px-3 py-2 text-sm text-amber-950">
            כרגע ההסבר לא מופיע בשום מקום באתר. סמנו לפחות אחת מהאפשרויות.
          </p>
        )}
      </div>

      {error.length > 0 && (
        <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}
      {message.length > 0 && (
        <p role="status" className="rounded-xl bg-primary/10 px-4 py-3 text-sm text-primary">
          {message}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            void save();
          }}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-6 font-semibold text-primary-foreground disabled:opacity-60"
        >
          <Save className="size-4" />
          {busy ? "שומר…" : "שמירה"}
        </button>
        <PreviewButton title="כך ייראה ההסבר באתר" label="תצוגה מקדימה">
          <ProjectBlock project={draft} imageSrc={shownImage} />
        </PreviewButton>
        <button
          type="button"
          onClick={() => {
            setDraft(saved);
            setPicture("");
            setError("");
            setMessage("");
          }}
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-border px-5 font-medium"
        >
          <RotateCcw className="size-4" />
          ביטול השינויים
        </button>
      </div>
    </div>
  );
}
