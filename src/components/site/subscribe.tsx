import { CircleCheck } from "lucide-react";
import { useState } from "react";
import type { ReactElement, SyntheticEvent } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { subscribeToUpdates } from "@/lib/api";
import { subscribeSchema } from "@/lib/subscribe";

export function Subscribe(): ReactElement {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(ev: SyntheticEvent<HTMLFormElement>): Promise<void> {
    ev.preventDefault();
    setError("");
    const parsed = subscribeSchema.safeParse({ name, email });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "נא לבדוק את הפרטים");
      return;
    }
    setSending(true);
    const result = await subscribeToUpdates({ data: parsed.data });
    setSending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setDone(true);
  }

  return (
    <section
      id="subscribe"
      className="signal-ring scroll-mt-24 rounded-[2rem] border border-neon/25 bg-card p-6 sm:p-10"
    >
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="font-display text-3xl font-extrabold tracking-tight">שלא תפספסו ערב</h2>
        <p className="mt-2 text-muted-foreground">
          השאירו שם וכתובת מייל — נעדכן אתכם במייל לפני כל אירוע, בלי הצפה.
        </p>
      </div>

      {done ? (
        <p className="mt-8 flex items-center justify-center gap-2 text-lg font-medium text-primary">
          <CircleCheck className="size-5" />
          תודה! נרשמתם לעדכונים.
        </p>
      ) : (
        <form
          onSubmit={(e) => {
            void onSubmit(e);
          }}
          className="mx-auto mt-7 grid max-w-2xl gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
        >
          <div className="grid gap-2 text-right">
            <Label htmlFor="s-name">שם</Label>
            <Input
              id="s-name"
              value={name}
              maxLength={100}
              autoComplete="name"
              onChange={(e) => {
                setName(e.target.value);
              }}
              className="h-12 rounded-xl bg-background"
            />
          </div>
          <div className="grid gap-2 text-right">
            <Label htmlFor="s-email">מייל</Label>
            <Input
              id="s-email"
              type="email"
              dir="ltr"
              value={email}
              maxLength={150}
              autoComplete="email"
              onChange={(e) => {
                setEmail(e.target.value);
              }}
              className="h-12 rounded-xl bg-background text-right"
            />
          </div>
          <button
            type="submit"
            disabled={sending}
            className="neon-glow inline-flex h-12 items-center justify-center rounded-xl bg-primary px-6 font-semibold text-primary-foreground transition-transform hover:scale-[1.03] disabled:opacity-60"
          >
            {sending ? "שולח…" : "עדכנו אותי"}
          </button>
        </form>
      )}

      {error.length > 0 && (
        <p className="mx-auto mt-4 max-w-2xl rounded-xl bg-destructive/10 px-4 py-3 text-center text-sm text-destructive">
          {error}
        </p>
      )}

      <p className="mt-4 text-center text-xs text-muted-foreground">
        הכתובת נשמרת רק לעדכונים על אירועים, ואפשר לבקש להסיר בכל עת.
      </p>
    </section>
  );
}
