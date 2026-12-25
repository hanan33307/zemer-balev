import { CalendarDays, Clock, Mail, MapPin } from "lucide-react";
import type { ReactElement } from "react";

import { useTexts } from "@/components/site/design-context";
import { Celebration } from "@/components/site/effects";
import { SiteDialog } from "@/components/site/site-dialog";
import { formatDay, formatShortDate, timeText, venueText } from "@/lib/events";
import type { ShowEvent } from "@/lib/events";

// A keepsake for whoever said they are coming: a ticket whose stub tears off.
export function TicketDialog({
  event,
  onClose,
  onInvite,
}: {
  event: ShowEvent;
  onClose: () => void;
  onInvite: (() => void) | null;
}): ReactElement {
  const t = useTexts();
  const place = venueText(event);
  return (
    <SiteDialog title={t["ticket.title"]} onClose={onClose}>
      <Celebration />
      <div className="ticket mt-4">
        <div className="ticket-main">
          <p className="text-sm font-semibold">{t["brand.name"]}</p>
          <p className="mt-1 font-display text-2xl font-extrabold leading-tight">{event.title}</p>
          <div className="mt-3 grid gap-1.5 text-base">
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
        <div className="ticket-stub">
          <span className="min-w-0 font-display text-lg font-extrabold">{t["ticket.stub"]}</span>
          <span dir="ltr" className="mono-nums shrink-0 text-lg font-bold">
            {formatShortDate(event)}
          </span>
        </div>
      </div>
      {t["ticket.note"] !== "" && (
        <p className="mt-9 text-center text-sm text-muted-foreground">{t["ticket.note"]}</p>
      )}
      {onInvite !== null && (
        <button
          type="button"
          onClick={onInvite}
          className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 font-bold text-primary-foreground"
        >
          <Mail className="size-5 shrink-0" />
          {t["ticket.invite"]}
        </button>
      )}
    </SiteDialog>
  );
}
