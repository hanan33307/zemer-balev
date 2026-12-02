import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import type { ReactElement } from "react";
import { z } from "zod";

import { unsubscribeFromUpdates } from "@/lib/api";
import { SITE } from "@/lib/site";

const searchSchema = z.object({
  id: z.string().default(""),
  sig: z.string().default(""),
});

export const Route = createFileRoute("/unsubscribe")({
  staticData: { sitemap: false },
  validateSearch: searchSchema,
  head: () => ({
    meta: [{ title: `הסרה מרשימת העדכונים · ${SITE.name}` }, { name: "robots", content: "noindex" }],
  }),
  component: UnsubscribePage,
});

function UnsubscribePage(): ReactElement {
  const { id, sig } = Route.useSearch();
  const [state, setState] = useState<"idle" | "busy" | "done" | "failed">("idle");
  const [message, setMessage] = useState("");

  async function confirm(): Promise<void> {
    setState("busy");
    const parsed = z.object({ id: z.uuid(), sig: z.string().regex(/^[0-9a-f]{64}$/u) }).safeParse({
      id,
      sig,
    });
    if (!parsed.success) {
      setMessage("הקישור לא תקין. אפשר לפנות אלינו ונסיר אתכם ידנית.");
      setState("failed");
      return;
    }
    const result = await unsubscribeFromUpdates({ data: parsed.data });
    if (result.ok) {
      setState("done");
    } else {
      setMessage(result.error);
      setState("failed");
    }
  }

  return (
    <main id="main-content" className="dark flex min-h-screen items-center justify-center bg-background px-4 text-foreground">
      <div className="w-full max-w-md rounded-3xl border border-neon/30 bg-card p-8 text-center">
        <h1 className="font-display text-2xl font-bold">{SITE.name}</h1>
        {state === "done" ? (
          <p className="mt-6 leading-relaxed">
            הוסרתם מרשימת העדכונים ולא תקבלו מאיתנו עוד הודעות על אירועים חדשים.
          </p>
        ) : (
          <>
            <p className="mt-6 leading-relaxed">
              רוצים להפסיק לקבל הודעות על אירועים חדשים?
            </p>
            <button
              type="button"
              disabled={state === "busy"}
              onClick={() => {
                void confirm();
              }}
              className="mt-6 h-12 w-full rounded-xl bg-primary font-semibold text-primary-foreground disabled:opacity-60"
            >
              {state === "busy" ? "מסיר…" : "כן, להסיר אותי מהרשימה"}
            </button>
            {state === "failed" && (
              <p className="mt-4 text-sm text-destructive">{message}</p>
            )}
          </>
        )}
        <a href="/" className="mt-6 inline-block text-sm text-muted-foreground hover:text-primary">
          חזרה לאתר
        </a>
      </div>
    </main>
  );
}
