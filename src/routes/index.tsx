import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import type { SyntheticEvent, ReactElement } from "react";
import { CalendarDays, Clock, MapPin, Navigation, Phone, Ticket } from "lucide-react";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";
import { EVENTS, INFO_LINE, wazeUrl } from "@/lib/events";
import type { ShowEvent } from "@/lib/events";
import { subscribeSchema } from "@/lib/subscribe";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const TITLE = "אירועי השם הפקות — זיצים וערבי שירה";
const DESC = "ערבי ניגונים ושירה חסידית: תאריכים, מקומות, מחירים וקו מידע טלפוני.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const FAQ = [
  {
    q: "צריך להירשם מראש?",
    a: "לא. מגיעים, משלמים בכניסה ומצטרפים לשירה.",
  },
  {
    q: "איך משלמים?",
    a: "התשלום בכניסה לאירוע. לפרטים על אמצעי התשלום אפשר להתקשר לקו המידע.",
  },
  {
    q: "האם האירועים מתאימים למשפחות?",
    a: "לפרטים על כל אירוע, התקשרו לקו המידע ותשמעו את העדכון המלא.",
  },
  {
    q: "איך אדע על אירועים חדשים?",
    a: "השאירו שם וטלפון בטופס למטה, או התקשרו לקו המידע לשמוע עדכון.",
  },
];

function Detail({ icon, children }: { icon: ReactElement; children: string }): ReactElement {
  return (
    <div className="flex items-center gap-2">
      <span className="shrink-0 opacity-80">{icon}</span>
      <span className="min-w-0">{children}</span>
    </div>
  );
}

function NextEvent({ event }: { event: ShowEvent }): ReactElement {
  return (
    <section className="rounded-3xl bg-hero p-6 text-hero-foreground shadow-lg sm:p-10">
      <p className="text-sm font-medium tracking-wide text-accent">האירוע הקרוב</p>
      <h1 className="mt-2 font-display text-3xl font-bold leading-tight sm:text-4xl">
        {event.title}
      </h1>
      <div className="mt-6 grid gap-3 text-lg sm:grid-cols-2">
        <Detail icon={<CalendarDays className="size-5" />}>{event.date}</Detail>
        <Detail icon={<Clock className="size-5" />}>{`בשעה ${event.time}`}</Detail>
        <Detail icon={<MapPin className="size-5" />}>{`${event.venue}, ${event.address}`}</Detail>
        <Detail icon={<Ticket className="size-5" />}>{`כניסה: ${event.price}`}</Detail>
      </div>
      <Button
        asChild
        size="lg"
        className="mt-8 h-14 w-full bg-accent text-lg text-accent-foreground hover:bg-accent/90 sm:w-auto sm:px-10"
      >
        <a href={wazeUrl(event.address)} target="_blank" rel="noopener noreferrer">
          <Navigation className="size-5" />
          ניווט בוויז
        </a>
      </Button>
    </section>
  );
}

function InfoLine(): ReactElement {
  return (
    <section className="rounded-3xl border-2 border-primary/30 bg-card p-6 text-center sm:p-8">
      <h2 className="font-display text-2xl font-bold">קו המידע הטלפוני</h2>
      <a
        href={`tel:${INFO_LINE.replaceAll("-", "")}`}
        className="mt-3 inline-flex items-center gap-3 text-4xl font-bold text-primary sm:text-5xl"
        dir="ltr"
      >
        <Phone className="size-8" />
        {INFO_LINE}
      </a>
      <p className="mx-auto mt-3 max-w-md text-muted-foreground">
        התקשרו לשמוע עדכון על האירועים הקרובים, ואפשר גם להשאיר שאלה — נחזור אליכם.
      </p>
    </section>
  );
}

function UpcomingList({ events }: { events: Array<ShowEvent> }): ReactElement | null {
  if (events.length === 0) {
    return null;
  }
  return (
    <section>
      <h2 className="font-display text-2xl font-bold">האירועים הבאים</h2>
      <ul className="mt-4 grid gap-3">
        {events.map((e) => (
          <li
            key={`${e.date}-${e.title}`}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-2xl bg-card p-5 shadow-sm"
          >
            <div className="min-w-0">
              <h3 className="font-bold">{e.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{`${e.date} · ${e.time} · ${e.price}`}</p>
              <p className="text-sm text-muted-foreground">{`${e.venue}, ${e.address}`}</p>
            </div>
            <Button asChild variant="outline" size="sm" className="shrink-0">
              <a
                href={wazeUrl(e.address)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`ניווט בוויז אל ${e.venue}`}
              >
                <Navigation className="size-4" />
                וויז
              </a>
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function SubscribeForm(): ReactElement {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  async function onSubmit(ev: SyntheticEvent<HTMLFormElement>): Promise<void> {
    ev.preventDefault();
    const parsed = subscribeSchema.safeParse({ name, phone });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "נא לבדוק את הפרטים");
      return;
    }
    setSending(true);
    const { error } = await supabase.from("update_subscribers").insert(parsed.data);
    setSending(false);
    if (error !== null) {
      toast.error("משהו השתבש, נסו שוב");
      return;
    }
    setDone(true);
  }

  return (
    <section className="rounded-3xl bg-secondary p-6 sm:p-8">
      <h2 className="font-display text-2xl font-bold">רוצים לשמוע על האירועים הבאים?</h2>
      <p className="mt-1 text-muted-foreground">השאירו שם וטלפון ונעדכן אתכם.</p>
      {done ? (
        <p className="mt-6 text-lg font-medium text-primary">תודה! נרשמתם לעדכונים.</p>
      ) : (
        <form
          onSubmit={(e) => void onSubmit(e)}
          className="mt-6 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
        >
          <div className="grid gap-2">
            <Label htmlFor="name">שם</Label>
            <Input
              id="name"
              value={name}
              maxLength={100}
              onChange={(e) => {
                setName(e.target.value);
              }}
              className="h-12 bg-card"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="phone">טלפון</Label>
            <Input
              id="phone"
              type="tel"
              dir="ltr"
              value={phone}
              maxLength={15}
              onChange={(e) => {
                setPhone(e.target.value);
              }}
              className="h-12 bg-card text-right"
            />
          </div>
          <Button type="submit" size="lg" disabled={sending} className="h-12">
            {sending ? "שולח…" : "הרשמה לעדכונים"}
          </Button>
        </form>
      )}
    </section>
  );
}

function Index(): ReactElement {
  const [next, ...rest] = EVENTS;
  return (
    <main className="mx-auto grid max-w-3xl gap-8 px-4 py-8 sm:py-12">
      <header className="text-center">
        <p className="font-display text-2xl font-bold text-primary">אירועי השם הפקות</p>
        <p className="text-sm text-muted-foreground">זיצים וערבי שירה</p>
      </header>
      {next !== undefined && <NextEvent event={next} />}
      <InfoLine />
      <UpcomingList events={rest} />
      <SubscribeForm />
      <section>
        <h2 className="font-display text-2xl font-bold">שאלות נפוצות</h2>
        <Accordion type="single" collapsible className="mt-4 rounded-2xl bg-card px-5">
          {FAQ.map((f) => (
            <AccordionItem key={f.q} value={f.q}>
              <AccordionTrigger className="text-right text-base">{f.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
      <footer className="pb-4 text-center text-sm text-muted-foreground">
        אירועי השם הפקות · ניגון אחד מחבר לבבות
      </footer>
    </main>
  );
}
