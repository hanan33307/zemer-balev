import { Send } from "lucide-react";
import { useState } from "react";
import type { ReactElement, SyntheticEvent } from "react";

import { Container, GridBackdrop } from "@/components/site/stage-decor";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const POPULAR = ["ניגון שמחה", "כי הנה כחומר", "ממקומך", "ניגון דביקות", "אנא בכח"];

export function SongRequest({ onRequest }: { onRequest: (song: string) => void }): ReactElement {
  const [song, setSong] = useState("");

  function onSubmit(ev: SyntheticEvent<HTMLFormElement>): void {
    ev.preventDefault();
    const trimmed = song.trim();
    if (trimmed.length === 0) {
      return;
    }
    onRequest(trimmed);
    setSong("");
  }

  return (
    <section
      id="requests"
      className="console relative scroll-mt-24 overflow-hidden py-14 text-hero-foreground sm:py-20"
    >
      <GridBackdrop />

      <Container className="relative z-10 max-w-xl text-center">
        <p className="mono-nums inline-flex items-center gap-2 text-xs tracking-widest text-neon">
          <span className="animate-glow-pulse size-1.5 rounded-full bg-neon" />
          06 / REQUESTS
        </p>
        <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight">
          איזה ניגון אתם רוצים לשמוע?
        </h2>
        <p className="mt-2 text-hero-foreground/65">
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
              className="h-13 rounded-xl border-hero-foreground/20 bg-white/5 text-hero-foreground placeholder:text-hero-foreground/35"
            />
          </div>
          <button
            type="submit"
            className="neon-glow inline-flex h-13 items-center justify-center gap-2 rounded-xl bg-neon px-7 font-bold text-ink transition-transform hover:scale-[1.03]"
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
              className="rounded-full border border-hero-foreground/15 px-3.5 py-1.5 text-sm text-hero-foreground/70 transition-all hover:border-neon/70 hover:text-neon"
            >
              {name}
            </button>
          ))}
        </div>
      </Container>
    </section>
  );
}
