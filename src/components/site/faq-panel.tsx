import { ChevronDown, ChevronUp, Copy, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import type { ReactElement, SyntheticEvent } from "react";

import { FaqPreview } from "@/components/site/admin-previews";
import { PreviewButton } from "@/components/site/preview-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveFaq } from "@/lib/api";
import { DEFAULT_FAQ, faqSchema, shownQuestions } from "@/lib/faq";
import type { FaqItem } from "@/lib/faq";

const SMALL_BUTTON =
  "inline-flex h-9 items-center gap-1.5 rounded-full border border-border px-3 text-sm font-medium disabled:opacity-40";

export function FaqPanel({
  saved,
  onSaved,
}: {
  saved: Array<FaqItem>;
  onSaved: (faq: Array<FaqItem>) => void;
}): ReactElement {
  const [items, setItems] = useState<Array<FaqItem>>(saved);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  function change(next: Array<FaqItem>): void {
    setNote("");
    setItems(next);
  }

  function update(id: string, patch: Partial<FaqItem>): void {
    change(items.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }

  // Swaps the question at this position with the one after it.
  function swapWithNext(index: number): void {
    const next = [...items];
    const pair = next.slice(index, index + 2);
    next.splice(index, 2, ...pair.slice(1), ...pair.slice(0, 1));
    change(next);
  }

  function duplicate(index: number, item: FaqItem): void {
    const next = [...items];
    next.splice(index + 1, 0, { ...item, id: globalThis.crypto.randomUUID(), hidden: true });
    change(next);
  }

  async function submit(ev: SyntheticEvent<HTMLFormElement>): Promise<void> {
    ev.preventDefault();
    setError("");
    setNote("");
    const parsed = faqSchema.safeParse({ items });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "נא לבדוק את הפרטים");
      return;
    }
    setBusy(true);
    const result = await saveFaq({ data: parsed.data });
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onSaved(parsed.data.items);
    setNote("נשמר. השינוי כבר מופיע באתר (אחרי רענון העמוד).");
  }

  return (
    <form
      onSubmit={(e) => {
        void submit(e);
      }}
      className="grid gap-4 rounded-3xl border border-border bg-card p-6"
    >
      <h3 className="font-display text-lg font-bold">עריכת "שאלות נפוצות"</h3>
      <p className="text-sm text-muted-foreground">
        לכל שאלה בוחרים אם תוצג באתר. "שכפול" יוצר נוסח נוסף של אותה שאלה, מוסתר עד שתבחרו בו. אחרי
        כל שינוי לוחצים "שמירה". כשאף שאלה לא מוצגת, האזור לא יופיע באתר.
      </p>

      {items.map((item, index) => (
        <div
          key={item.id}
          className={`grid gap-3 rounded-2xl border border-border p-4 ${item.hidden ? "border-dashed" : ""}`}
        >
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={!item.hidden}
              onChange={(e) => {
                update(item.id, { hidden: !e.target.checked });
              }}
              className="size-5 accent-[var(--neon)]"
            />
            {item.hidden ? "מוסתרת" : "מוצגת באתר"}
          </label>
          <div className="grid gap-1.5">
            <Label htmlFor={`q-${item.id}`}>{`שאלה ${String(index + 1)}`}</Label>
            <Input
              id={`q-${item.id}`}
              value={item.q}
              maxLength={200}
              onChange={(e) => {
                update(item.id, { q: e.target.value });
              }}
              className="bg-background"
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor={`a-${item.id}`}>תשובה</Label>
            <Textarea
              id={`a-${item.id}`}
              value={item.a}
              rows={3}
              maxLength={1000}
              onChange={(e) => {
                update(item.id, { a: e.target.value });
              }}
              className="bg-background"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={index === 0}
              onClick={() => {
                swapWithNext(index - 1);
              }}
              className={SMALL_BUTTON}
            >
              <ChevronUp className="size-4" />
              למעלה
            </button>
            <button
              type="button"
              disabled={index === items.length - 1}
              onClick={() => {
                swapWithNext(index);
              }}
              className={SMALL_BUTTON}
            >
              <ChevronDown className="size-4" />
              למטה
            </button>
            <button
              type="button"
              disabled={items.length >= 30}
              onClick={() => {
                duplicate(index, item);
              }}
              className={SMALL_BUTTON}
            >
              <Copy className="size-4" />
              שכפול
            </button>
            <button
              type="button"
              onClick={() => {
                change(items.filter((other) => other.id !== item.id));
              }}
              className={`${SMALL_BUTTON} text-destructive`}
            >
              <Trash2 className="size-4" />
              מחיקה
            </button>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={() => {
          change([...items, { id: globalThis.crypto.randomUUID(), q: "", a: "", hidden: false }]);
        }}
        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-dashed border-border font-medium"
      >
        <Plus className="size-4" />
        הוספת שאלה
      </button>

      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={busy}
          className="h-11 rounded-xl bg-primary px-6 font-semibold text-primary-foreground disabled:opacity-60"
        >
          {busy ? "שומר…" : "שמירה"}
        </button>
        <PreviewButton title={'תצוגה מקדימה של "שאלות נפוצות"'}>
          <FaqPreview items={shownQuestions(items)} />
        </PreviewButton>
        <button
          type="button"
          onClick={() => {
            change(DEFAULT_FAQ);
          }}
          className="h-11 rounded-xl border border-border px-5 font-medium"
        >
          החזרת השאלות המקוריות
        </button>
      </div>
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
