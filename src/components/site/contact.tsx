import { CircleCheck, Send } from "lucide-react";
import { useState } from "react";
import type { ReactElement, SyntheticEvent } from "react";

import { useTexts } from "@/components/site/design-context";
import { Container } from "@/components/site/stage-decor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { sendMessage } from "@/lib/api";
import { messageSchema } from "@/lib/schemas";

export function Contact(): ReactElement {
  const t = useTexts();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(ev: SyntheticEvent<HTMLFormElement>): Promise<void> {
    ev.preventDefault();
    setError("");
    const parsed = messageSchema.safeParse({ name, phone, email, kind: "", body });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "נא לבדוק את הפרטים");
      return;
    }
    setSending(true);
    const result = await sendMessage({ data: parsed.data });
    setSending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setDone(true);
  }

  return (
    <section id="contact" className="scroll-mt-24 py-10 sm:py-20">
      <Container className="max-w-2xl">
        <div className="text-center">
          {t["contact.label"] !== "" && (
            <p className="mono-nums inline-flex items-center gap-2 text-xs tracking-widest text-neon">
              <span className="animate-glow-pulse size-1.5 rounded-full bg-neon" />
              <span className="section-number">{t["contact.label"]}</span>
            </p>
          )}
          <h2 className="mt-2 font-display text-2xl font-extrabold tracking-normal sm:text-4xl">
            {t["contact.title"]}
          </h2>
          {t["contact.subtitle"] !== "" && (
            <p className="mt-2 text-muted-foreground">{t["contact.subtitle"]}</p>
          )}
        </div>

        {done ? (
          <div className="mt-8 rounded-3xl border border-neon/40 bg-card p-5 sm:p-8 text-center">
            <CircleCheck className="mx-auto size-10 text-neon" />
            <p className="mt-3 text-xl font-bold">{t["contact.doneTitle"]}</p>
            {t["contact.doneText"] !== "" && (
              <p className="mt-1 text-muted-foreground">{t["contact.doneText"]}</p>
            )}
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              void onSubmit(e);
            }}
            className="mt-8 grid gap-4"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="c-name">{t["contact.name"]}</Label>
                <Input
                  id="c-name"
                  value={name}
                  maxLength={100}
                  autoComplete="name"
                  onChange={(e) => {
                    setName(e.target.value);
                  }}
                  className="h-12 rounded-xl bg-card"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="c-phone">{t["contact.phone"]}</Label>
                <Input
                  id="c-phone"
                  type="tel"
                  dir="ltr"
                  value={phone}
                  maxLength={15}
                  autoComplete="tel"
                  onChange={(e) => {
                    setPhone(e.target.value);
                  }}
                  className="h-12 rounded-xl bg-card text-right"
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="c-email">{t["contact.email"]}</Label>
              <Input
                id="c-email"
                type="email"
                dir="ltr"
                required
                value={email}
                maxLength={150}
                autoComplete="email"
                onChange={(e) => {
                  setEmail(e.target.value);
                }}
                className="h-12 rounded-xl bg-card text-right"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="c-body">{t["contact.body"]}</Label>
              <Textarea
                id="c-body"
                value={body}
                maxLength={2000}
                rows={4}
                placeholder={t["contact.bodyPlaceholder"]}
                onChange={(e) => {
                  setBody(e.target.value);
                }}
                className="rounded-xl bg-card"
              />
            </div>

            {error.length > 0 && (
              <p className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {error}
              </p>
            )}

            <Button
              type="submit"
              disabled={sending}
              className="neon-glow inline-flex min-h-13 w-full whitespace-normal py-3 items-center justify-center gap-2 rounded-xl bg-primary px-7 text-lg font-bold text-primary-foreground transition-transform hover:scale-[1.02] disabled:opacity-60"
            >
              <Send className="size-5" />
              {sending ? "שולח…" : t["contact.send"]}
            </Button>
          </form>
        )}
      </Container>
    </section>
  );
}
