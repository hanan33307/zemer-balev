import { CalendarDays, Clock, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import type { ReactElement } from "react";

import { useTexts } from "@/components/site/design-context";
import { SiteDialog } from "@/components/site/site-dialog";
import { inviteLine, parseInvite } from "@/lib/community";
import type { Invite } from "@/lib/community";
import { formatDay, timeText, venueText } from "@/lib/events";
import type { ShowEvent } from "@/lib/events";

// An envelope that opens, and the invitation that comes out of it. Without motion only the
// invitation is there.
export function InviteCard({ invite, event }: { invite: Invite; event: ShowEvent }): ReactElement {
  const t = useTexts();
  const place = venueText(event);
  return (
    <div className="invite-scene mt-4">
      <div aria-hidden="true" className="envelope">
        <div className="envelope-letter" />
        <div className="envelope-front" />
        <div className="envelope-flap" />
        <div className="envelope-seal">♪</div>
      </div>
      <div className="invite-card">
        <p className="font-display text-2xl font-extrabold leading-snug">
          {`${inviteLine(invite)} ${t["invite.to"]}!`}
        </p>
        <p className="mt-4 font-display text-xl font-bold">{event.title}</p>
        <div className="mx-auto mt-3 grid w-fit max-w-full gap-1.5 text-right">
          <p className="flex items-start gap-2">
            <CalendarDays className="mt-1 size-4 shrink-0" />
            <span className="min-w-0">{formatDay(event)}</span>
          </p>
          <p className="flex items-start gap-2">
            <Clock className="mt-1 size-4 shrink-0" />
            <span className="min-w-0">{timeText(event)}</span>
          </p>
          {place.length > 0 && (
            <p className="flex items-start gap-2">
              <MapPin className="mt-1 size-4 shrink-0" />
              <span className="min-w-0">{place}</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// Greets a visitor who came through a personal invitation link.
export function InviteGreeting({ event }: { event: ShowEvent }): ReactElement | null {
  const t = useTexts();
  const [invite, setInvite] = useState<Invite | null>(null);

  useEffect(() => {
    setInvite(parseInvite(globalThis.location.hash));
  }, []);

  if (invite === null) {
    return null;
  }

  function close(): void {
    setInvite(null);
    // The names leave the address bar, so the page can be shared onwards as it is.
    globalThis.history.replaceState(globalThis.history.state, "", globalThis.location.pathname);
  }

  return (
    <SiteDialog title={t["invite.greeting"]} onClose={close}>
      <InviteCard invite={invite} event={event} />
      <button
        type="button"
        onClick={close}
        className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-primary px-4 py-2 font-bold text-primary-foreground"
      >
        {t["invite.open"]}
      </button>
    </SiteDialog>
  );
}
