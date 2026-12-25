import { CircleCheck, Hand, Mail } from "lucide-react";
import { useEffect, useState } from "react";
import type { ReactElement } from "react";

import { useTexts } from "@/components/site/design-context";
import { InviteDialog } from "@/components/site/invite-dialog";
import { TicketDialog } from "@/components/site/ticket-dialog";
import { setComing } from "@/lib/api";
import type { PublicCommunity } from "@/lib/community";
import { deviceId, keep, recall } from "@/lib/device";
import type { ShowEvent } from "@/lib/events";

const BUTTON =
  "inline-flex min-h-14 min-w-0 items-center justify-center gap-2 rounded-2xl px-6 py-2 text-center text-lg font-bold disabled:opacity-60";

// Under the next event: "I'm coming" with the number of people coming, and a personal invitation.
export function JoinBar({
  event,
  community,
}: {
  event: ShowEvent;
  community: PublicCommunity;
}): ReactElement | null {
  const t = useTexts();
  const [coming, setMine] = useState(false);
  const [count, setCount] = useState(community.comingCount);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState<"" | "ticket" | "invite">("");
  const memoryKey = `coming:${event.id}`;

  useEffect(() => {
    setMine(recall(memoryKey) === "yes");
  }, [memoryKey]);

  if (!community.coming && !community.invite) {
    return null;
  }

  async function answer(next: boolean): Promise<void> {
    setError("");
    setBusy(true);
    try {
      const result = await setComing({
        data: { event: event.id, device: deviceId(), coming: next },
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      keep(memoryKey, next ? "yes" : "no");
      setMine(next);
      setCount(result.count);
      if (next) {
        setOpen("ticket");
      }
    } catch {
      setError("אין חיבור כרגע. נסו שוב.");
    } finally {
      setBusy(false);
    }
  }

  function close(): void {
    setOpen("");
  }

  return (
    <div className="mt-5 grid gap-3 border-t border-hero-foreground/10 pt-5">
      {community.coming && count !== null && (
        <p role="status" className="font-display text-lg font-bold text-neon">
          {t["coming.count"].replace("{מספר}", String(count))}
        </p>
      )}
      <div className="grid gap-2 sm:flex sm:flex-wrap">
        {community.coming && !coming && (
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              void answer(true);
            }}
            className={`${BUTTON} neon-glow bg-neon text-ink transition-transform hover:scale-[1.03]`}
          >
            <Hand className="size-5 shrink-0" />
            {busy ? "רושם…" : t["coming.button"]}
          </button>
        )}
        {community.coming && coming && (
          <button
            type="button"
            onClick={() => {
              setOpen("ticket");
            }}
            className={`${BUTTON} border border-neon/60 bg-neon/10 text-neon`}
          >
            <CircleCheck className="size-5 shrink-0" />
            {t["coming.done"]}
          </button>
        )}
        {community.invite && (
          <button
            type="button"
            onClick={() => {
              setOpen("invite");
            }}
            className={`${BUTTON} border border-hero-foreground/25 text-hero-foreground transition-colors hover:border-neon/60 hover:text-neon`}
          >
            <Mail className="size-5 shrink-0" />
            {t["invite.button"]}
          </button>
        )}
      </div>
      {community.coming && coming && (
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            void answer(false);
          }}
          className="min-h-11 justify-self-start text-sm text-hero-foreground/75 underline"
        >
          {t["coming.cancel"]}
        </button>
      )}
      {error.length > 0 && (
        <p role="alert" className="text-sm font-semibold">
          {error}
        </p>
      )}
      {open === "ticket" && (
        <TicketDialog
          event={event}
          onClose={close}
          onInvite={
            community.invite
              ? () => {
                  setOpen("invite");
                }
              : null
          }
        />
      )}
      {open === "invite" && <InviteDialog event={event} onClose={close} />}
    </div>
  );
}
