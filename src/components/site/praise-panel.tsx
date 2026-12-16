import { CircleCheck, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import type { ReactElement, SyntheticEvent } from "react";

import { PraisePreview } from "@/components/site/admin-previews";
import { PreviewButton } from "@/components/site/preview-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { approveTestimonial, deleteTestimonial, saveTestimonial } from "@/lib/api";
import type { TestimonialRow } from "@/lib/db.server";
import { adminPraiseSchema } from "@/lib/schemas";

const PILL = "inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-sm font-medium";
const PREVIEW = `${PILL} border border-neon/60 text-primary`;

interface PraiseForm {
  id: string | null;
  name: string;
  role: string;
  quote: string;
  approved: boolean;
}

const BLANK: PraiseForm = { id: null, name: "", role: "", quote: "", approved: true };

function statusText(row: TestimonialRow, seen: ReadonlyArray<string>): string {
  if (row.approved) {
    return "מופיע באתר";
  }
  return seen.includes(row.id) ? "לא מוצג" : "ממתין לאישור";
}

function PraiseEditor({
  start,
  onClose,
  onSaved,
}: {
  start: PraiseForm;
  onClose: () => void;
  onSaved: () => void;
}): ReactElement {
  const [form, setForm] = useState<PraiseForm>(start);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(ev: SyntheticEvent<HTMLFormElement>): Promise<void> {
    ev.preventDefault();
    setError("");
    const parsed = adminPraiseSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "נא לבדוק את הפרטים");
      return;
    }
    setBusy(true);
    const result = await saveTestimonial({ data: parsed.data });
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onSaved();
  }

  return (
    <form
      onSubmit={(e) => {
        void submit(e);
      }}
      className="grid gap-4 rounded-3xl border border-neon/40 bg-card p-6"
    >
      <h3 className="font-display text-lg font-bold">
        {form.id === null ? "הוספת פירגון" : "עריכת פירגון"}
      </h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <Label htmlFor="praise-name">שם</Label>
          <Input
            id="praise-name"
            value={form.name}
            maxLength={80}
            onChange={(e) => {
              setForm({ ...form, name: e.target.value });
            }}
            className="h-11 bg-background"
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="praise-role">תיאור קצר (לא חובה)</Label>
          <Input
            id="praise-role"
            value={form.role}
            maxLength={80}
            onChange={(e) => {
              setForm({ ...form, role: e.target.value });
            }}
            className="h-11 bg-background"
          />
        </div>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="praise-quote">הפירגון</Label>
        <Textarea
          id="praise-quote"
          value={form.quote}
          maxLength={600}
          rows={4}
          onChange={(e) => {
            setForm({ ...form, quote: e.target.value });
          }}
          className="bg-background"
        />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={form.approved}
          onChange={(e) => {
            setForm({ ...form, approved: e.target.checked });
          }}
          className="size-4"
        />
        מוצג באתר
      </label>
      {error.length > 0 && (
        <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={busy}
          className="h-11 rounded-xl bg-primary px-6 font-semibold text-primary-foreground disabled:opacity-60"
        >
          {busy ? "שומר…" : "שמירה"}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="h-11 rounded-xl border border-border px-5 font-medium"
        >
          סגירה
        </button>
      </div>
    </form>
  );
}

export function PraisePanel({
  rows,
  seen,
  onChanged,
}: {
  rows: Array<TestimonialRow>;
  seen: Array<string>;
  onChanged: () => void;
}): ReactElement {
  const [editing, setEditing] = useState<PraiseForm | null>(null);

  function run(work: Promise<unknown>): void {
    void work.finally(onChanged);
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setEditing(BLANK);
          }}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-6 font-semibold text-primary-foreground"
        >
          <Plus className="size-4" />
          הוספת פירגון
        </button>
        <PreviewButton
          title="תצוגה מקדימה של אזור הפירגונים"
          label="תצוגה מקדימה של מה שמופיע באתר"
        >
          <PraisePreview rows={rows.filter((row) => row.approved)} />
        </PreviewButton>
      </div>
      <p className="text-sm text-muted-foreground">
        בוחרים לכל פירגון אם יוצג באתר. כשאף אחד לא מוצג, האתר מציג את שלושת הפירגונים הקבועים.
      </p>

      {editing !== null && (
        <PraiseEditor
          key={editing.id ?? "new"}
          start={editing}
          onClose={() => {
            setEditing(null);
          }}
          onSaved={() => {
            setEditing(null);
            onChanged();
          }}
        />
      )}

      {rows.length === 0 && (
        <p className="rounded-2xl bg-card p-6 text-muted-foreground">אין עדיין פירגונים.</p>
      )}

      <ul className="grid gap-3 xl:grid-cols-2">
        {rows.map((row) => (
          <li
            key={row.id}
            className={`rounded-2xl border bg-card p-5 ${
              statusText(row, seen) === "ממתין לאישור" ? "border-neon/50" : "border-border"
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-bold">{row.name}</p>
                {row.role !== null && row.role.length > 0 && (
                  <p className="text-sm text-muted-foreground">{row.role}</p>
                )}
              </div>
              <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold">
                {statusText(row, seen)}
              </span>
            </div>
            <p className="mt-3 whitespace-pre-wrap leading-relaxed">{row.quote}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  run(approveTestimonial({ data: { id: row.id, approved: !row.approved } }));
                }}
                className={`${PILL} bg-secondary`}
              >
                {row.approved ? <EyeOff className="size-4" /> : <CircleCheck className="size-4" />}
                {row.approved ? "הסרה מהאתר" : "הצגה באתר"}
              </button>
              {statusText(row, seen) === "ממתין לאישור" && (
                <button
                  type="button"
                  onClick={() => {
                    run(approveTestimonial({ data: { id: row.id, approved: false } }));
                  }}
                  className={`${PILL} bg-secondary`}
                >
                  <EyeOff className="size-4" />
                  לא להציג
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setEditing({
                    id: row.id,
                    name: row.name,
                    role: row.role ?? "",
                    quote: row.quote,
                    approved: row.approved,
                  });
                  globalThis.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className={`${PILL} bg-secondary`}
              >
                <Pencil className="size-4" />
                עריכה
              </button>
              <PreviewButton title="תצוגה מקדימה של הפירגון" className={PREVIEW}>
                <PraisePreview
                  rows={rows.filter((other) => other.approved || other.id === row.id)}
                />
              </PreviewButton>
              <button
                type="button"
                onClick={() => {
                  if (globalThis.confirm(`למחוק את הפירגון של ${row.name}? אי אפשר לבטל מחיקה.`)) {
                    run(deleteTestimonial({ data: { id: row.id } }));
                  }
                }}
                className={`${PILL} text-destructive hover:bg-destructive/10`}
              >
                <Trash2 className="size-4" />
                מחיקה
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
