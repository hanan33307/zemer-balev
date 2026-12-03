import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import type { ReactElement, SyntheticEvent } from "react";

import { AboutPreview } from "@/components/site/admin-previews";
import { PreviewButton } from "@/components/site/preview-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DEFAULT_ABOUT } from "@/lib/about";
import type { AboutContent } from "@/lib/about";
import { aboutLibrarySchema, activeContent } from "@/lib/about-versions";
import type { AboutLibrary, AboutVersion } from "@/lib/about-versions";
import { saveAboutLibrary } from "@/lib/api";

const FIELDS: Array<{ key: keyof AboutContent; label: string; rows: number }> = [
  { key: "title", label: "כותרת", rows: 1 },
  { key: "text", label: "הטקסט הראשי", rows: 5 },
  { key: "note", label: "שורה נוספת (אפשר להשאיר ריק)", rows: 3 },
  { key: "quote", label: "הציטוט שבמסגרת (ריק = בלי מסגרת)", rows: 4 },
  { key: "signature", label: "החתימה מתחת לציטוט", rows: 1 },
];

const SMALL =
  "inline-flex h-11 items-center gap-2 rounded-xl border border-border px-5 font-medium";

export function AboutPanel({
  saved,
  onSaved,
}: {
  saved: AboutLibrary;
  onSaved: (library: AboutLibrary, about: AboutContent) => void;
}): ReactElement {
  const [library, setLibrary] = useState<AboutLibrary>(saved);
  const [editingId, setEditingId] = useState(saved.activeId);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const editing = library.versions.find((version) => version.id === editingId);
  const onSite = editingId === library.activeId;

  function change(next: AboutLibrary): void {
    setNote("");
    setError("");
    setLibrary(next);
  }

  function update(patch: Partial<AboutVersion>): void {
    change({
      ...library,
      versions: library.versions.map((version) =>
        version.id === editingId ? { ...version, ...patch } : version,
      ),
    });
  }

  function addVersion(): void {
    const id = globalThis.crypto.randomUUID();
    const copy = {
      id,
      name: `נוסח ${String(library.versions.length + 1)}`,
      content: editing?.content ?? DEFAULT_ABOUT,
    };
    change({ ...library, versions: [...library.versions, copy] });
    setEditingId(id);
  }

  async function save(next: AboutLibrary, done: string): Promise<void> {
    setNote("");
    setError("");
    const parsed = aboutLibrarySchema.safeParse(next);
    const about = parsed.success ? activeContent(parsed.data) : undefined;
    if (!parsed.success || about === undefined) {
      setError(parsed.error?.issues[0]?.message ?? "נא לבדוק את הפרטים");
      return;
    }
    setBusy(true);
    const result = await saveAboutLibrary({ data: parsed.data });
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setLibrary(parsed.data);
    onSaved(parsed.data, about);
    setNote(done);
  }

  function remove(): void {
    const versions = library.versions.filter((version) => version.id !== editingId);
    setEditingId(library.activeId);
    void save({ ...library, versions }, "הנוסח נמחק.");
  }

  function submit(ev: SyntheticEvent<HTMLFormElement>): void {
    ev.preventDefault();
    void save(
      library,
      onSite ? "נשמר. השינוי מופיע באתר (אחרי רענון העמוד)." : "נשמר. הנוסח הזה עוד לא מוצג באתר.",
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-4 rounded-3xl border border-border bg-card p-6">
      <h3 className="font-display text-lg font-bold">עריכת אזור "אודות"</h3>
      <p className="text-sm text-muted-foreground">
        אפשר לשמור כמה נוסחים ולבחור איזה מהם יוצג באתר.
      </p>

      <div className="flex flex-wrap gap-2">
        {library.versions.map((version) => (
          <button
            key={version.id}
            type="button"
            aria-pressed={version.id === editingId}
            onClick={() => {
              setNote("");
              setError("");
              setEditingId(version.id);
            }}
            className={`inline-flex h-11 items-center gap-2 rounded-xl border px-4 text-sm font-semibold ${
              version.id === editingId ? "border-primary bg-primary/10" : "border-border"
            }`}
          >
            {version.name}
            {version.id === library.activeId && (
              <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
                מוצג באתר
              </span>
            )}
          </button>
        ))}
        <button
          type="button"
          onClick={addVersion}
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-dashed border-border px-4 text-sm font-medium"
        >
          <Plus className="size-4" />
          נוסח חדש
        </button>
      </div>

      {editing !== undefined && (
        <>
          <div className="grid gap-1.5">
            <Label htmlFor="about-name">שם הנוסח (רק לניהול)</Label>
            <Input
              id="about-name"
              value={editing.name}
              maxLength={40}
              onChange={(e) => {
                update({ name: e.target.value });
              }}
              className="h-11 bg-background"
            />
          </div>
          {FIELDS.map((field) => (
            <div key={field.key} className="grid gap-1.5">
              <Label htmlFor={`about-${field.key}`}>{field.label}</Label>
              <Textarea
                id={`about-${field.key}`}
                value={editing.content[field.key]}
                rows={field.rows}
                onChange={(e) => {
                  update({ content: { ...editing.content, [field.key]: e.target.value } });
                }}
                className="min-h-11 bg-background"
              />
            </div>
          ))}

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={busy}
              className="h-11 rounded-xl bg-primary px-6 font-semibold text-primary-foreground disabled:opacity-60"
            >
              {busy ? "שומר…" : "שמירה"}
            </button>
            {!onSite && (
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  void save(
                    { ...library, activeId: editingId },
                    "הנוסח הזה מוצג עכשיו באתר (אחרי רענון העמוד).",
                  );
                }}
                className="h-11 rounded-xl border border-primary px-5 font-semibold text-primary disabled:opacity-60"
              >
                הצגת הנוסח הזה באתר
              </button>
            )}
            <PreviewButton title={'תצוגה מקדימה של "אודות"'}>
              <AboutPreview content={editing.content} />
            </PreviewButton>
            <button
              type="button"
              onClick={() => {
                update({ content: DEFAULT_ABOUT });
              }}
              className={SMALL}
            >
              החזרת הטקסט המקורי
            </button>
            {!onSite && (
              <button type="button" onClick={remove} className={`${SMALL} text-destructive`}>
                <Trash2 className="size-4" />
                מחיקת הנוסח
              </button>
            )}
          </div>
        </>
      )}

      {note.length > 0 && (
        <p className="rounded-xl bg-primary/10 px-4 py-3 text-sm font-medium text-primary">
          {note}
        </p>
      )}
      {error.length > 0 && (
        <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}
    </form>
  );
}
