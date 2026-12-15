import { RotateCcw, Save, Trash2, Upload } from "lucide-react";
import { useState } from "react";
import type { ReactElement } from "react";

import { PinnedPost } from "@/components/site/pinned-post";
import { PreviewButton } from "@/components/site/preview-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { savePinned } from "@/lib/api";
import { SECTIONS } from "@/lib/design";
import { photoUrl } from "@/lib/gallery";
import { photoToDataUrl } from "@/lib/image-file";
import { pinnedInputSchema } from "@/lib/pinned";
import type { Pinned } from "@/lib/pinned";

const SMALL =
  "inline-flex h-10 items-center gap-1.5 rounded-xl border border-border px-3 text-sm disabled:opacity-40";

// The post pinned at the top of the home page: text, picture, button, end date.
export function PinnedPanel({
  saved,
  onSaved,
}: {
  saved: Pinned;
  onSaved: () => void;
}): ReactElement {
  const [draft, setDraft] = useState<Pinned>(saved);
  // A picture chosen from the computer, not saved yet.
  const [picture, setPicture] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  function change(next: Partial<Pinned>): void {
    setDraft((before) => ({ ...before, ...next }));
    setMessage("");
  }

  const shownImage =
    picture.length > 0 ? picture : draft.image.length > 0 ? photoUrl(draft.image) : "";

  async function save(): Promise<void> {
    setError("");
    setMessage("");
    const { image, ...fields } = draft;
    const parsed = pinnedInputSchema.safeParse({
      ...fields,
      keepImage: image.length > 0 && picture.length === 0,
      picture,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "נא לבדוק את הפרטים");
      return;
    }
    setBusy(true);
    const result = await savePinned({ data: parsed.data });
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setPicture("");
    setMessage(draft.on ? "נשמר. ההודעה מוצגת בראש האתר." : "נשמר. ההודעה כבויה ולא מוצגת באתר.");
    onSaved();
  }

  return (
    <div className="grid gap-4 rounded-3xl border border-border bg-card p-5">
      <div>
        <h3 className="font-display text-lg font-bold">הודעה מוצמדת</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          הודעה אחת שמופיעה בראש דף הבית, מעל האירוע הקרוב. כותרת, טקסט, תמונה וכפתור הם לא חובה,
          אבל צריך לפחות כותרת או טקסט.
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
        מוצגת באתר
      </label>

      <div className="grid gap-1.5">
        <Label htmlFor="pin-title">כותרת</Label>
        <Input
          id="pin-title"
          value={draft.title}
          maxLength={100}
          onChange={(event) => {
            change({ title: event.target.value });
          }}
          className="h-11 bg-background"
        />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="pin-text">טקסט</Label>
        <Textarea
          id="pin-text"
          value={draft.text}
          maxLength={600}
          rows={4}
          onChange={(event) => {
            change({ text: event.target.value });
          }}
          className="bg-background"
        />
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
            בחירת תמונה מהמחשב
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
          <Label htmlFor="pin-button">נוסח הכפתור (לא חובה)</Label>
          <Input
            id="pin-button"
            value={draft.buttonLabel}
            maxLength={40}
            placeholder="לפרטים והרשמה"
            onChange={(event) => {
              change({ buttonLabel: event.target.value });
            }}
            className="h-11 bg-background"
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="pin-url">לאן הכפתור מוביל</Label>
          <Input
            id="pin-url"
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

      <div className="grid gap-1.5 sm:max-w-md">
        <Label htmlFor="pin-place">איפה להציג את ההודעה</Label>
        <select
          id="pin-place"
          value={draft.place}
          onChange={(event) => {
            change({ place: event.target.value });
          }}
          className="h-11 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="top">בראש הדף, מעל הכול</option>
          <option value="afterNext">מיד אחרי האירוע הקרוב</option>
          {SECTIONS.filter((section) => section.id !== "next").map((section) => (
            <option key={section.id} value={section.id}>
              {`לפני: ${section.label}`}
            </option>
          ))}
          <option value="end">בסוף הדף, מעל התחתית</option>
        </select>
      </div>

      <div className="grid gap-1.5 sm:max-w-xs">
        <Label htmlFor="pin-until">להציג עד תאריך (לא חובה)</Label>
        <Input
          id="pin-until"
          type="date"
          value={draft.until}
          onChange={(event) => {
            change({ until: event.target.value });
          }}
          className="h-11 bg-background"
        />
        <p className="text-xs text-muted-foreground">
          ההודעה יורדת לבד בסוף היום הזה. בלי תאריך היא נשארת עד שתכבה אותה.
        </p>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={draft.important}
          onChange={(event) => {
            change({ important: event.target.checked });
          }}
          className="size-4"
        />
        עדכון חשוב: להציג בצבע בולט
      </label>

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
        <PreviewButton title="כך תיראה ההודעה בראש האתר" label="תצוגה מקדימה">
          <PinnedPost post={draft} imageSrc={shownImage} />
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
