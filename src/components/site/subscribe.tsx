import { useTexts } from "@/components/site/design-context";
import { CircleCheck } from "lucide-react";
import { useState } from "react";
import type { ReactElement, SyntheticEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { subscribeToUpdates } from "@/lib/api";
import { subscribeSchema } from "@/lib/subscribe";

export function Subscribe(): ReactElement {
  const t = useTexts();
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
      className="signal-ring scroll-mt-24 rounded-[2rem] border border-neon/25 bg-card p-4 sm:p-10"
    >
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="font-display text-2xl font-extrabold tracking-normal sm:text-3xl">
          {t["subscribe.title"]}
        </h2>
        {t["subscribe.subtitle"] !== "" && (
          <p className="mt-2 text-muted-foreground">{t["subscribe.subtitle"]}</p>
        )}
      </div>

      {done ? (
        <p className="mt-8 flex items-center justify-center gap-2 text-lg font-medium text-primary">
          <CircleCheck className="size-5 shrink-0" />
          {t["subscribe.done"]}
        </p>
      ) : (
        <form
          onSubmit={(e) => {
            void onSubmit(e);
          }}
          className="mx-auto mt-7 grid max-w-2xl gap-4 sm:grid-cols-2 sm:items-end lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
        >
          <div className="grid min-w-0 gap-2 text-right">
            <Label htmlFor="s-name">{t["subscribe.name"]}</Label>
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
          <div className="grid min-w-0 gap-2 text-right">
            <Label htmlFor="s-email">{t["subscribe.email"]}</Label>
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
          <Button
            type="submit"
            disabled={sending}
            className="neon-glow inline-flex min-h-12 w-full whitespace-normal py-2 sm:col-span-2 lg:col-span-1 lg:w-auto items-center justify-center rounded-xl bg-primary px-6 font-semibold text-primary-foreground transition-transform hover:scale-[1.03] disabled:opacity-60"
          >
            {sending ? "שולח…" : t["subscribe.send"]}
          </Button>
        </form>
      )}

      {error.length > 0 && (
        <p className="mx-auto mt-4 max-w-2xl rounded-xl bg-destructive/10 px-4 py-3 text-center text-sm text-destructive">
          {error}
        </p>
      )}

      {t["subscribe.footnote"] !== "" && (
        <p className="mt-4 text-center text-xs text-muted-foreground">{t["subscribe.footnote"]}</p>
      )}
    </section>
  );
}
