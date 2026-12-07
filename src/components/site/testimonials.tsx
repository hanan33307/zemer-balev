import { CircleCheck, Quote, Send } from "lucide-react";
import { useState } from "react";
import type { ReactElement, SyntheticEvent } from "react";

import { useTexts } from "@/components/site/design-context";
import { followPointer } from "@/components/site/effects";
import { Reveal, SectionHead } from "@/components/site/stage-decor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { sendTestimonial } from "@/lib/api";
import type { Testimonial } from "@/lib/content";
import { testimonialSchema } from "@/lib/schemas";

function SubmitForm(): ReactElement {
  const t = useTexts();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [quote, setQuote] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(ev: SyntheticEvent<HTMLFormElement>): Promise<void> {
    ev.preventDefault();
    setError("");
    const parsed = testimonialSchema.safeParse({ name, role, quote });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "נא לבדוק את הפרטים");
      return;
    }
    setSending(true);
    const result = await sendTestimonial({ data: parsed.data });
    setSending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setName("");
    setRole("");
    setQuote("");
    setDone(true);
  }

  if (done) {
    return (
      <div className="mt-8 rounded-3xl border border-neon/40 bg-card p-7 text-center">
        <CircleCheck className="mx-auto size-9 text-neon" />
        <p className="mt-3 text-lg font-bold">{t["praise.thanksTitle"]}</p>
        {t["praise.thanksText"] !== "" && (
          <p className="mt-1 text-muted-foreground">{t["praise.thanksText"]}</p>
        )}
      </div>
    );
  }

  if (!open) {
    return (
      <div className="mt-8 text-center">
        <Button
          type="button"
          onClick={() => {
            setOpen(true);
          }}
          variant="outline"
          className="inline-flex min-h-12 w-full sm:w-auto whitespace-normal py-2 items-center gap-2 rounded-full border border-border px-7 font-semibold transition-all hover:border-neon/60 hover:bg-primary/10 hover:text-primary"
        >
          <Quote className="size-4" />
          {t["praise.open"]}
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        void onSubmit(e);
      }}
      className="mx-auto mt-8 grid max-w-2xl gap-4 rounded-3xl border border-neon/25 bg-card p-4 sm:p-8"
    >
      <p className="font-display text-xl font-bold">{t["praise.formTitle"]}</p>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <Label htmlFor="t-name">{t["praise.name"]}</Label>
          <Input
            id="t-name"
            value={name}
            maxLength={80}
            onChange={(e) => {
              setName(e.target.value);
            }}
            className="h-11 bg-background"
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="t-role">
            {t["praise.role"]} <span className="text-muted-foreground">(לא חובה)</span>
          </Label>
          <Input
            id="t-role"
            value={role}
            maxLength={80}
            placeholder={t["praise.rolePlaceholder"]}
            onChange={(e) => {
              setRole(e.target.value);
            }}
            className="h-11 bg-background"
          />
        </div>
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="t-quote">{t["praise.quote"]}</Label>
        <Textarea
          id="t-quote"
          value={quote}
          maxLength={600}
          rows={4}
          placeholder={t["praise.quotePlaceholder"]}
          onChange={(e) => {
            setQuote(e.target.value);
          }}
          className="bg-background"
        />
      </div>

      {error.length > 0 && (
        <p className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>
      )}

      <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap">
        <Button
          type="submit"
          disabled={sending}
          className="neon-glow inline-flex min-h-12 whitespace-normal py-2 items-center gap-2 rounded-xl bg-primary px-6 font-semibold text-primary-foreground disabled:opacity-60"
        >
          <Send className="size-4" />
          {sending ? "שולח…" : t["praise.send"]}
        </Button>
        <Button
          type="button"
          onClick={() => {
            setOpen(false);
          }}
          variant="outline"
          className="min-h-12 whitespace-normal rounded-xl border border-border px-5 font-medium"
        >
          {t["praise.cancel"]}
        </Button>
      </div>

      {t["praise.footnote"] !== "" && (
        <p className="text-xs text-muted-foreground">{t["praise.footnote"]}</p>
      )}
    </form>
  );
}

export function Testimonials({ items }: { items: Array<Testimonial> }): ReactElement {
  const t = useTexts();
  return (
    <section id="testimonials" className="scroll-mt-24">
      <Reveal>
        <SectionHead index={t["praise.label"]} title={t["praise.title"]} />
      </Reveal>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, i) => (
          <Reveal key={item.id} delay={i * 160} className="h-full">
            <figure
              onPointerMove={followPointer}
              className="spotlight group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card p-5 sm:p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-neon/50"
            >
              <span
                aria-hidden="true"
                className="absolute inset-y-0 right-0 w-px"
                style={{
                  background:
                    "linear-gradient(180deg, transparent, color-mix(in oklch, var(--neon) 60%, transparent), transparent)",
                }}
              />
              <Quote className="size-6 text-neon" />
              <blockquote className="mt-3 flex-1 leading-relaxed">{item.quote}</blockquote>
              <figcaption className="mt-5 border-t border-border pt-4">
                <p className="font-semibold">{item.name}</p>
                {item.role.length > 0 && (
                  <p className="text-sm text-muted-foreground">{item.role}</p>
                )}
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>

      <SubmitForm />
    </section>
  );
}
