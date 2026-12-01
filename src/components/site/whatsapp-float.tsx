import { MessageCircle } from "lucide-react";
import type { ReactElement } from "react";

import { whatsappHref } from "@/lib/site";

export function WhatsappFloat(): ReactElement {
  return (
    <a
      href={whatsappHref("היי! אשמח לפרטים על הופעה")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="שליחת הודעה בוואטסאפ"
      className="fixed bottom-5 left-5 z-50 inline-flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xl transition-transform hover:scale-110"
    >
      <MessageCircle className="size-7" />
    </a>
  );
}
