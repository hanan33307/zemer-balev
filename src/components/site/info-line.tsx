import { MessageCircle, Phone, Radio } from "lucide-react";
import type { ReactElement } from "react";

import { SITE, telHref, whatsappHref } from "@/lib/site";

const USES = [
  "לשמוע מתי ואיפה האירוע הקרוב",
  "להשאיר שאלה בהודעה — נחזור אליכם",
  "להירשם לעדכון לפני כל אירוע",
];

export function InfoLine(): ReactElement {
  return (
    <section
      id="line"
      className="relative overflow-hidden rounded-[2rem] border border-gold/30 bg-card p-6 shadow-sm sm:p-10"
    >
      <div className="grid items-center gap-8 sm:grid-cols-[1fr_auto]">
        <div>
          <p className="inline-flex items-center gap-2 text-sm font-medium text-primary">
            <Radio className="size-4" />
            גם בלי אינטרנט
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">קו המידע הטלפוני</h2>
          <p className="mt-2 max-w-md text-muted-foreground">
            כל הפרטים נמצאים גם בטלפון, בשיחה אחת — נוח לכל אחד, מכל מכשיר.
          </p>

          <ul className="mt-5 grid gap-2.5">
            {USES.map((use) => (
              <li key={use} className="flex items-start gap-2.5 text-sm sm:text-base">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-gold" />
                <span>{use}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col items-center gap-3 rounded-3xl bg-secondary/70 px-6 py-7">
          <span className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Phone className="size-6" />
          </span>
          <a
            href={telHref(SITE.infoLine)}
            dir="ltr"
            className="font-display text-3xl font-bold text-primary transition-transform hover:scale-105 sm:text-4xl"
          >
            {SITE.infoLine}
          </a>
          <a
            href={whatsappHref("שלום, יש לי שאלה על האירוע הקרוב")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground underline-offset-4 hover:text-primary hover:underline"
          >
            <MessageCircle className="size-4" />
            או שלחו הודעה בוואטסאפ
          </a>
        </div>
      </div>
    </section>
  );
}
