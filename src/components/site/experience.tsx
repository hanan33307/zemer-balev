import { Flame, MicVocal, Music4, Users } from "lucide-react";
import type { ReactElement, ReactNode } from "react";

const CARDS: Array<{ icon: ReactNode; title: string; text: string }> = [
  {
    icon: <Music4 className="size-6" />,
    title: "ניגונים שמכירים",
    text: "ניגוני חסידות וותיקים לצד שירים שכולם מכירים — נגינה חיה, בלי פלייבק.",
  },
  {
    icon: <MicVocal className="size-6" />,
    title: "שירה בציבור",
    text: "לא מופע שיושבים בו בשקט. באים לשיר, והקהל הוא חצי מהתזמורת.",
  },
  {
    icon: <Flame className="size-6" />,
    title: "אווירה של זיץ",
    text: "מתחילים ברגוע, ממשיכים לשמחה, ונגמרים בניגון אחד ארוך שלא רוצים לעזוב.",
  },
  {
    icon: <Users className="size-6" />,
    title: "מתאים לכולם",
    text: "ישיבה בהפרדה, מקום נגיש, וכניסה במחיר שמאפשר לבוא עם חברים.",
  },
];

export function Experience(): ReactElement {
  return (
    <section id="experience" className="scroll-mt-24">
      <div className="text-center">
        <h2 className="font-display text-3xl font-bold">איך נראה ערב אצלנו</h2>
        <p className="mt-2 text-muted-foreground">שלוש שעות של ניגון, בלי למהר לשום מקום</p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {CARDS.map((card) => (
          <article
            key={card.title}
            className="rounded-3xl border border-border/70 bg-card p-6 transition-colors hover:border-gold/50"
          >
            <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary">
              {card.icon}
            </span>
            <h3 className="mt-4 font-display text-xl font-bold">{card.title}</h3>
            <p className="mt-2 leading-relaxed text-muted-foreground">{card.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
