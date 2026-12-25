import { Copy, Eye, Link } from "lucide-react";
import { useState } from "react";
import type { ReactElement } from "react";

import { useTexts } from "@/components/site/design-context";
import { InviteCard } from "@/components/site/invite-greeting";
import { SiteDialog } from "@/components/site/site-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cleanName, inviteHash, inviteLine } from "@/lib/community";
import type { Invite } from "@/lib/community";
import { eventLink } from "@/lib/event-page";
import { formatDay, timeText, venueText } from "@/lib/events";
import type { ShowEvent } from "@/lib/events";

const ACTION =
  "inline-flex min-h-12 min-w-0 items-center justify-center gap-2 rounded-xl px-4 py-2 font-semibold disabled:opacity-50";

function HowMany({
  legend,
  many,
  onChange,
}: {
  legend: string;
  many: boolean;
  onChange: (many: boolean) => void;
}): ReactElement {
  return (
    <fieldset className="min-w-0">
      <legend className="text-sm font-medium">{legend}</legend>
      <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-xl bg-secondary p-1">
        {[false, true].map((value) => (
          <button
            key={String(value)}
            type="button"
            aria-pressed={many === value}
            onClick={() => {
              onChange(value);
            }}
            className={`min-h-11 rounded-lg text-sm font-semibold ${
              many === value ? "bg-primary text-primary-foreground" : ""
            }`}
          >
            {value ? "כמה אנשים" : "אדם אחד"}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

// Writes a personal invitation: one or several people inviting one or several others.
export function InviteDialog({
  event,
  onClose,
}: {
  event: ShowEvent;
  onClose: () => void;
}): ReactElement {
  const t = useTexts();
  const [draft, setDraft] = useState<Invite>({
    from: "",
    fromMany: false,
    to: "",
    toMany: false,
  });
  const [note, setNote] = useState("");
  const [preview, setPreview] = useState(false);

  const invite: Invite = { ...draft, from: cleanName(draft.from), to: cleanName(draft.to) };
  const ready = invite.from.length > 0;
  const link = `${eventLink(event.id)}${inviteHash(invite)}`;
  const line = `${inviteLine(invite)} ${t["invite.to"]}`;
  const text = [
    `${line}:`,
    event.title,
    [formatDay(event), timeText(event)].join(" · "),
    venueText(event),
    "",
    link,
  ]
    .filter((part, index) => part.length > 0 || index === 4)
    .join("\n");

  function change(next: Partial<Invite>): void {
    setDraft((before) => ({ ...before, ...next }));
    setNote("");
  }

  function copy(value: string, done: string): void {
    void globalThis.navigator.clipboard.writeText(value).then(
      () => {
        setNote(done);
        return null;
      },
      () => {
        setNote(`ההעתקה נחסמה. אפשר לסמן ולהעתיק מכאן: ${value}`);
        return null;
      },
    );
  }

  if (preview) {
    return (
      <SiteDialog title={t["invite.title"]} onClose={onClose}>
        <InviteCard invite={invite} event={event} />
        <button
          type="button"
          onClick={() => {
            setPreview(false);
          }}
          className={`${ACTION} mt-4 w-full border border-border`}
        >
          חזרה לעריכה
        </button>
      </SiteDialog>
    );
  }

  return (
    <SiteDialog title={t["invite.title"]} onClose={onClose}>
      <div className="mt-4 grid gap-4">
        <HowMany
          legend="מי מזמין?"
          many={draft.fromMany}
          onChange={(fromMany) => {
            change({ fromMany });
          }}
        />
        <div className="grid gap-1.5">
          <Label htmlFor="inv-from">{draft.fromMany ? "השמות שלכם" : "השם שלך"}</Label>
          <Input
            id="inv-from"
            value={draft.from}
            maxLength={60}
            placeholder={draft.fromMany ? "משה ויענקי" : "משה"}
            onChange={(event_) => {
              change({ from: event_.target.value });
            }}
            className="h-12 bg-background"
          />
        </div>
        <HowMany
          legend="את מי מזמינים?"
          many={draft.toMany}
          onChange={(toMany) => {
            change({ toMany });
          }}
        />
        <div className="grid gap-1.5">
          <Label htmlFor="inv-to">
            {draft.toMany ? "השמות שלהם (לא חובה)" : "השם שלו (לא חובה)"}
          </Label>
          <Input
            id="inv-to"
            value={draft.to}
            maxLength={60}
            placeholder={draft.toMany ? "חברי החבורה" : "שימי"}
            onChange={(event_) => {
              change({ to: event_.target.value });
            }}
            className="h-12 bg-background"
          />
        </div>

        <p className="rounded-xl bg-background p-3 text-center font-display text-lg font-bold">
          {ready ? line : "כתבו מי מזמין, וכאן תופיע ההזמנה"}
        </p>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={!ready}
            onClick={() => {
              copy(text, "ההזמנה הועתקה. עכשיו מדביקים אותה בהודעה לחבר.");
            }}
            className={`${ACTION} col-span-2 bg-primary text-primary-foreground`}
          >
            <Copy className="size-5 shrink-0" />
            העתקת ההזמנה
          </button>
          <button
            type="button"
            disabled={!ready}
            onClick={() => {
              copy(link, "הקישור הועתק.");
            }}
            className={`${ACTION} border border-border text-sm`}
          >
            <Link className="size-4 shrink-0" />
            רק הקישור
          </button>
          <button
            type="button"
            disabled={!ready}
            onClick={() => {
              setPreview(true);
            }}
            className={`${ACTION} border border-border text-sm`}
          >
            <Eye className="size-4 shrink-0" />
            איך זה ייראה
          </button>
        </div>
        {note.length > 0 && (
          <p
            role="status"
            className="rounded-xl bg-primary/10 px-4 py-3 text-sm break-words text-primary"
          >
            {note}
          </p>
        )}
      </div>
    </SiteDialog>
  );
}
