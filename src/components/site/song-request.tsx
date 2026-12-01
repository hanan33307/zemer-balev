import { Send } from "lucide-react";
import { useState } from "react";
import type { ReactElement, SyntheticEvent } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { whatsappHref } from "@/lib/site";

const POPULAR = ["ניגון שמחה", "כי הנה כחומר", "ממקומך", "ניגון דביקות", "אנא בכח"];

export function SongRequest(): ReactElement {
  const [song, setSong] = useState("");

  function onSubmit(ev: SyntheticEvent<HTMLFormElement>): void {
    ev.preventDefault();
    const trimmed = song.trim();
    if (trimmed.length === 0) {
      return;
    }
    const url = whatsappHref(`שלום! אשמח שתנגנו באירוע הקרוב: ${trimmed}`);
    globalThis.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <section
      id="requests"
      className="stage-surface grain relative scroll-mt-24 overflow-hidden rounded-[2rem] p-6 text-hero-foreground sm:p-10"
    >
      <div className="relative z-10 mx-auto max-w-xl text-center">
        <h2 className="font-display text-3xl font-bold">איזה ניגון אתם רוצים לשמוע?</h2>
        <p className="mt-2 text-hero-foreground/70">
          כתבו שם של שיר או ניגון, ונשתדל לנגן אותו בערב הקרוב.
        </p>

        <form onSubmit={onSubmit} className="mt-7 flex flex-col gap-3 sm:flex-row">
          <div className="flex-1 text-right">
            <Label htmlFor="song" className="sr-only">
              שם השיר
            </Label>
            <Input
              id="song"
              value={song}
              maxLength={80}
              placeholder="לדוגמה: ניגון שמחה"
              onChange={(e) => {
                setSong(e.target.value);
              }}
              className="h-13 border-hero-foreground/20 bg-white/10 text-hero-foreground placeholder:text-hero-foreground/40"
            />
          </div>
          <button
            type="submit"
            className="inline-flex h-13 items-center justify-center gap-2 rounded-xl bg-gold px-7 font-bold text-ink transition-transform hover:scale-[1.03]"
          >
            <Send className="size-4" />
            שליחת בקשה
          </button>
        </form>

        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {POPULAR.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => {
                setSong(name);
              }}
              className="rounded-full border border-hero-foreground/20 px-3.5 py-1.5 text-sm text-hero-foreground/75 transition-colors hover:border-gold/60 hover:text-gold"
            >
              {name}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
