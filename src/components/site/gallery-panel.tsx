import { ArrowDown, ArrowUp, Trash2, Upload } from "lucide-react";
import { useState } from "react";
import type { ReactElement } from "react";

import { Input } from "@/components/ui/input";
import { saveGallery, uploadPhoto } from "@/lib/api";
import { gallerySchema, newPhotoId, photoUrl } from "@/lib/gallery";
import type { Photo } from "@/lib/gallery";
import { photoToDataUrl } from "@/lib/image-file";

const SMALL =
  "inline-flex h-10 items-center gap-1.5 rounded-xl border border-border px-3 text-sm disabled:opacity-40";

function moved(list: Array<Photo>, from: number, step: -1 | 1): Array<Photo> {
  const copy = [...list];
  const [item] = copy.splice(from, 1);
  if (item !== undefined) {
    copy.splice(from + step, 0, item);
  }
  return copy;
}

// Photos from past events: upload, caption, order, show or hide, delete.
export function GalleryPanel({
  photos,
  onChanged,
}: {
  photos: Array<Photo>;
  onChanged: () => void;
}): ReactElement {
  const [list, setList] = useState<Array<Photo>>(photos);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);

  function change(next: Array<Photo>): void {
    setList(next);
    setDirty(true);
    setMessage("");
  }

  function uploadFrom(files: Array<File>, index: number, failed: number): void {
    const file = files[index];
    if (file === undefined) {
      setBusy(false);
      setMessage(
        failed === 0
          ? "התמונות הועלו ומופיעות באתר."
          : `חלק מהתמונות לא הועלו (${String(failed)}). נסו קובץ JPG או PNG אחר.`,
      );
      onChanged();
      return;
    }
    setMessage(`מעלה תמונה ${String(index + 1)} מתוך ${String(files.length)}…`);
    const id = newPhotoId();
    void photoToDataUrl(file)
      .then((picture) => uploadPhoto({ data: { id, caption: "", picture } }))
      .then(
        (result) => {
          // The server puts a new photo first; the list here does the same.
          if (result.ok) {
            setList((before) => [{ id, caption: "", hidden: false }, ...before]);
          }
          uploadFrom(files, index + 1, result.ok ? failed : failed + 1);
          return null;
        },
        () => {
          uploadFrom(files, index + 1, failed + 1);
          return null;
        },
      );
  }

  async function save(): Promise<void> {
    setError("");
    setMessage("");
    const parsed = gallerySchema.safeParse({ photos: list });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "נא לבדוק את הפרטים");
      return;
    }
    setBusy(true);
    const result = await saveGallery({ data: parsed.data });
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setDirty(false);
    setMessage("השינויים נשמרו.");
    onChanged();
  }

  return (
    <div className="grid gap-4">
      <div className="rounded-3xl border border-border bg-card p-5">
        <h3 className="font-display text-lg font-bold">תמונות מאירועים</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          התמונות מופיעות באתר באזור &quot;תמונות מהאירועים&quot;, בשביל מי שלא צופה בסרטונים. אפשר
          לבחור כמה תמונות בבת אחת. האזור מופיע באתר רק כשיש בו לפחות תמונה אחת.
        </p>
        <label
          className={`mt-4 inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-primary px-6 font-semibold text-primary-foreground ${
            busy || dirty ? "pointer-events-none opacity-60" : ""
          }`}
        >
          <Upload className="size-4" />
          העלאת תמונות מהמחשב
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            multiple
            disabled={busy || dirty}
            className="sr-only"
            onChange={(event) => {
              const input = event.currentTarget;
              const files = [...(input.files ?? [])];
              input.value = "";
              if (files.length === 0) {
                return;
              }
              setError("");
              setBusy(true);
              uploadFrom(files, 0, 0);
            }}
          />
        </label>
        {dirty && (
          <p className="mt-2 text-sm text-muted-foreground">
            יש שינויים שלא נשמרו. שמרו אותם לפני העלאת תמונות חדשות.
          </p>
        )}
      </div>

      {list.length === 0 && (
        <p className="rounded-3xl border border-dashed border-border p-6 text-center text-muted-foreground">
          עוד אין תמונות.
        </p>
      )}

      <ul className="grid gap-3">
        {list.map((photo, index) => (
          <li
            key={photo.id}
            className={`grid gap-3 rounded-3xl border border-border bg-card p-4 sm:grid-cols-[7rem_minmax(0,1fr)] ${
              photo.hidden ? "opacity-70" : ""
            }`}
          >
            <img
              src={photoUrl(photo.id)}
              alt=""
              loading="lazy"
              className="h-28 w-28 rounded-2xl bg-secondary object-cover"
            />
            <div className="grid content-start gap-3">
              <Input
                value={photo.caption}
                maxLength={200}
                placeholder="כיתוב לתמונה (לא חובה), למשל: ערב שירה, חנוכה"
                aria-label={`כיתוב לתמונה ${String(index + 1)}`}
                onChange={(event) => {
                  change(
                    list.map((item) =>
                      item.id === photo.id ? { ...item, caption: event.target.value } : item,
                    ),
                  );
                }}
                className="h-11 bg-background"
              />
              <div className="flex flex-wrap items-center gap-2">
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={!photo.hidden}
                    onChange={(event) => {
                      change(
                        list.map((item) =>
                          item.id === photo.id ? { ...item, hidden: !event.target.checked } : item,
                        ),
                      );
                    }}
                    className="size-4"
                  />
                  מוצגת באתר
                </label>
                <button
                  type="button"
                  disabled={index === 0}
                  aria-label="הזזה למעלה"
                  onClick={() => {
                    change(moved(list, index, -1));
                  }}
                  className={SMALL}
                >
                  <ArrowUp className="size-4" />
                </button>
                <button
                  type="button"
                  disabled={index === list.length - 1}
                  aria-label="הזזה למטה"
                  onClick={() => {
                    change(moved(list, index, 1));
                  }}
                  className={SMALL}
                >
                  <ArrowDown className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (deleting === photo.id) {
                      setDeleting(null);
                      change(list.filter((item) => item.id !== photo.id));
                    } else {
                      setDeleting(photo.id);
                    }
                  }}
                  className={`${SMALL} ${deleting === photo.id ? "border-destructive text-destructive" : ""}`}
                >
                  <Trash2 className="size-4" />
                  {deleting === photo.id ? "בטוח? לחצו שוב למחיקה" : "מחיקה"}
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {error.length > 0 && (
        <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}
      {message.length > 0 && (
        <p role="status" className="rounded-xl bg-secondary px-4 py-3 text-sm">
          {message}
        </p>
      )}

      {dirty && (
        <div className="sticky bottom-4 flex flex-wrap gap-2 rounded-2xl border border-neon/40 bg-card p-3 shadow-lg">
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              void save();
            }}
            className="h-11 rounded-xl bg-primary px-6 font-semibold text-primary-foreground disabled:opacity-60"
          >
            {busy ? "שומר…" : "שמירת השינויים"}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setList(photos);
              setDirty(false);
              setDeleting(null);
            }}
            className="h-11 rounded-xl border border-border px-5 font-medium"
          >
            ביטול השינויים
          </button>
        </div>
      )}
    </div>
  );
}
