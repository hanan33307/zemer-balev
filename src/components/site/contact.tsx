import { CircleCheck, Phone, Send } from "lucide-react";
import { useEffect, useState } from "react";
import type { ReactElement, SyntheticEvent } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { sendMessage } from "@/lib/api";
import { messageSchema } from "@/lib/schemas";
import { EVENT_KINDS, SITE, telHref } from "@/lib/site";

export function Contact({ prefill }: { prefill: string }): ReactElement {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [kind, setKind] = useState<string>("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (prefill.length === 0) {
      return;
    }
    setBody(`אשמח שתנגנו באירוע הקרוב: ${prefill}`);
    setKind("בקשת שיר");
    setDone(false);
  }, [prefill]);

  async function onSubmit(ev: SyntheticEvent<HTMLFormElement>): Promise<void> {
    ev.preventDefault();
    setError("");
    const parsed = messageSchema.safeParse({ name, phone, email, kind, body });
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
    <section
      id="contact"
      className="stage-surface grain relative scroll-mt-24 overflow-hidden rounded-[2rem] p-6 text-hero-foreground sm:p-10"
    >
      <div className="relative z-10 mx-auto max-w-2xl">
        <div className="text-center">
          <p className="text-sm font-semibold tracking-wide text-gold">בואו נדבר</p>
          <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
            מגיעים להרים לכם את האירוע
          </h2>
          <p className="mt-2 text-hero-foreground/70">
            השאירו פרטים ונחזור אליכם בהקדם עם הצעה מותאמת.
          </p>
        </div>

        {done ? (
          <div className="mt-8 rounded-3xl border border-gold/40 bg-white/5 p-8 text-center">
            <CircleCheck className="mx-auto size-10 text-gold" />
            <p className="mt-3 text-xl font-bold">ההודעה נשלחה!</p>
            <p className="mt-1 text-hero-foreground/70">נחזור אליכם בהקדם.</p>
          </div>
        ) : (
          <form onSubmit={(e) => { void onSubmit(e); }} className="mt-8 grid gap-4">
            <div className="grid gap-2">
              <span className="text-sm font-medium">סוג האירוע</span>
              <div className="flex flex-wrap gap-2">
                {EVENT_KINDS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => {
                      setKind(option);
                    }}
                    className={
                      kind === option
                        ? "rounded-full border border-gold bg-gold px-4 py-2 text-sm font-semibold text-ink"
                        : "rounded-full border border-hero-foreground/25 px-4 py-2 text-sm text-hero-foreground/80 transition-colors hover:border-gold/60"
                    }
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="c-name">שם</Label>
                <Input
                  id="c-name"
                  value={name}
                  maxLength={100}
                  autoComplete="name"
                  onChange={(e) => {
                    setName(e.target.value);
                  }}
                  className="h-12 border-hero-foreground/20 bg-white/10 text-hero-foreground"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="c-phone">טלפון</Label>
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
                  className="h-12 border-hero-foreground/20 bg-white/10 text-right text-hero-foreground"
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="c-email">
                מייל <span className="text-hero-foreground/50">(לא חובה)</span>
              </Label>
              <Input
                id="c-email"
                type="email"
                dir="ltr"
                value={email}
                maxLength={150}
                autoComplete="email"
                onChange={(e) => {
                  setEmail(e.target.value);
                }}
                className="h-12 border-hero-foreground/20 bg-white/10 text-right text-hero-foreground"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="c-body">ההודעה</Label>
              <Textarea
                id="c-body"
                value={body}
                maxLength={2000}
                rows={4}
                placeholder="מתי האירוע, איפה, וכל מה שחשוב שנדע"
                onChange={(e) => {
                  setBody(e.target.value);
                }}
                className="border-hero-foreground/20 bg-white/10 text-hero-foreground placeholder:text-hero-foreground/40"
              />
            </div>

            {error.length > 0 && (
              <p className="rounded-xl bg-destructive/20 px-4 py-3 text-sm text-hero-foreground">
                {error}
              </p>
            )}

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="submit"
                disabled={sending}
                className="inline-flex h-13 flex-1 items-center justify-center gap-2 rounded-xl bg-gold px-7 text-lg font-bold text-ink transition-transform hover:scale-[1.02] disabled:opacity-60"
              >
                <Send className="size-5" />
                {sending ? "שולח…" : "שלחו לי הצעה"}
              </button>
              <a
                href={telHref(SITE.infoLine)}
                className="inline-flex h-13 items-center justify-center gap-2 rounded-xl border border-hero-foreground/25 px-6 font-medium transition-colors hover:bg-white/10"
              >
                <Phone className="size-4" />
                או התקשרו
              </a>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
