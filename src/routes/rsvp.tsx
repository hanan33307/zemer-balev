import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import type { ReactElement } from "react";
import { z } from "zod";

import { Celebration } from "@/components/site/effects";
import { answerRsvp } from "@/lib/api";
import { rsvpSchema } from "@/lib/schemas";
import { SITE } from "@/lib/site";

const searchSchema = z.object({
  c: z.string().default(""),
  id: z.string().default(""),
  sig: z.string().default(""),
  a: z.string().default(""),
});

const COMING_LABEL = 'בעז"ה אני מתכונן להגיע';
const NOT_COMING_LABEL = "לא אוכל להגיע הפעם";

export const Route = createFileRoute("/rsvp")({
  staticData: { sitemap: false },
  validateSearch: searchSchema,
  head: () => ({
    meta: [{ title: `אישור הגעה · ${SITE.name}` }, { name: "robots", content: "noindex" }],
  }),
  component: RsvpPage,
});

const CHOSEN = "h-12 w-full rounded-xl bg-primary font-semibold text-primary-foreground disabled:opacity-60";
const OTHER = "h-12 w-full rounded-xl border border-border font-semibold disabled:opacity-60";

// The answer is saved only on a click here, because mail scanners open links by themselves.
function RsvpPage(): ReactElement {
  const { c, id, sig, a } = Route.useSearch();
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState("");
  const [error, setError] = useState("");
  const highlighted = saved.length > 0 ? saved : a;

  async function send(answer: "yes" | "no"): Promise<void> {
    setError("");
    const parsed = rsvpSchema.safeParse({ campaign: c, id, sig, answer });
    if (!parsed.success) {
      setError("הקישור לא תקין.");
      return;
    }
    setBusy(true);
    const result = await answerRsvp({ data: parsed.data });
    setBusy(false);
    if (result.ok) {
      setSaved(answer);
    } else {
      setError(result.error);
    }
  }

  return (
    <main id="main-content" className="dark flex min-h-screen items-center justify-center bg-background px-4 text-foreground">
      {saved === "yes" && <Celebration />}
      <div className="w-full max-w-md rounded-3xl border border-neon/30 bg-card p-8 text-center">
        <h1 className="font-display text-2xl font-bold">{SITE.name}</h1>
        <p className="mt-6 leading-relaxed">
          {saved.length > 0
            ? "תודה, התשובה נרשמה. אפשר לשנות אותה כאן בכל עת."
            : "נשמח לדעת אם תגיעו. לחצו על התשובה שלכם:"}
        </p>
        <div className="mt-6 grid gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              void send("yes");
            }}
            className={highlighted === "no" ? OTHER : CHOSEN}
          >
            {saved === "yes" ? `✓ ${COMING_LABEL}` : COMING_LABEL}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              void send("no");
            }}
            className={highlighted === "no" ? CHOSEN : OTHER}
          >
            {saved === "no" ? `✓ ${NOT_COMING_LABEL}` : NOT_COMING_LABEL}
          </button>
        </div>
        {error.length > 0 && <p className="mt-4 text-sm text-destructive">{error}</p>}
        <a href="/" className="mt-6 inline-block text-sm text-muted-foreground hover:text-primary">
          חזרה לאתר
        </a>
      </div>
    </main>
  );
}
