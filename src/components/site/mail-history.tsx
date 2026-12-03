import type { ReactElement } from "react";

import { EmailPreview } from "@/components/site/admin-previews";
import { PreviewButton } from "@/components/site/preview-button";
import type { SentMessage } from "@/lib/api";

function dateText(iso: string): string {
  return iso === "" ? "" : new Date(iso).toLocaleDateString("he-IL");
}

export function MailHistory({ items }: { items: Array<SentMessage> }): ReactElement {
  return (
    <section className="rounded-3xl border border-border bg-card p-6">
      <h3 className="font-display text-lg font-bold">היסטוריית הודעות שנשלחו</h3>
      {items.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">
          עוד אין הודעות בהיסטוריה. לחיצה על "הודעה חדשה" מעבירה לכאן את ההודעה הקודמת.
        </p>
      ) : (
        <ul className="mt-3 grid gap-2">
          {items.map((item) => (
            <li key={item.id}>
              <details className="rounded-2xl bg-secondary px-4 py-3">
                <summary className="cursor-pointer">
                  <span className="font-semibold">{item.subject}</span>
                  <span className="mr-2 text-sm text-muted-foreground">
                    {`${dateText(item.sentAt)} · נשלח ל-${String(item.sentCount)}`}
                    {item.rsvp &&
                      ` · אישרו הגעה: ${String(item.comingCount)} · לא יגיעו: ${String(item.notComingCount)}`}
                  </span>
                </summary>
                <p className="my-3 whitespace-pre-wrap leading-relaxed">{item.body}</p>
                <PreviewButton title="כך נראה המייל" label="הצגת המייל">
                  <EmailPreview subject={item.subject} body={item.body} withRsvp={item.rsvp} />
                </PreviewButton>
              </details>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
