import { CircleCheck, Send } from "lucide-react";
import { useState } from "react";
import type { ReactElement, SyntheticEvent } from "react";

import { useTexts } from "@/components/site/design-context";
import { Container, GridBackdrop } from "@/components/site/stage-decor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { sendSongRequest } from "@/lib/api";
import { lines } from "@/lib/design";
import { songRequestSchema } from "@/lib/schemas";

const FIELD_CLASS =
  "h-13 rounded-xl border-hero-foreground/20 bg-hero-foreground/5 text-hero-foreground placeholder:text-hero-foreground/35";

export function SongRequest(): ReactElement {
  const t = useTexts();
  const [song, setSong] = useState("");
  const [name, setName] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(ev: SyntheticEvent<HTMLFormElement>): Promise<void> {
    ev.preventDefault();
    setError("");
    const parsed = songRequestSchema.safeParse({ name, song });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "נא לבדוק את הפרטים");
      return;
    }
    setSending(true);
    const result = await sendSongRequest({ data: parsed.data });
    setSending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setSong("");
    setName("");
    setDone(true);
  }

  return (
    <section
      id="requests"
      className="console stage relative scroll-mt-24 overflow-hidden py-10 text-hero-foreground sm:py-20"
    >
      <GridBackdrop />

      <Container className="relative z-10 max-w-xl text-center">
        {t["requests.label"] !== "" && (
          <p className="mono-nums inline-flex items-center gap-2 text-xs tracking-widest text-neon">
            <span className="animate-glow-pulse size-1.5 rounded-full bg-neon" />
            <span className="section-number">{t["requests.label"]}</span>
          </p>
        )}
        <h2 className="mt-2 font-display text-2xl font-extrabold tracking-normal sm:text-3xl">
          {t["requests.title"]}
        </h2>
        {t["requests.subtitle"] !== "" && (
          <p className="mt-2 text-hero-foreground/65">{t["requests.subtitle"]}</p>
        )}

        {done ? (
          <div className="mt-8 rounded-2xl border border-neon/40 bg-hero-foreground/5 p-7">
            <CircleCheck className="mx-auto size-9 text-neon" />
            <p className="mt-3 text-lg font-bold">{t["requests.done"]}</p>
            <Button
              type="button"
              onClick={() => {
                setDone(false);
              }}
              variant="link"
              className="mt-3 min-h-11 text-sm text-neon underline-offset-4 hover:underline"
            >
              {t["requests.again"]}
            </Button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              void onSubmit(e);
            }}
            className="mt-7 grid gap-3"
          >
            <div className="text-right">
              <Label htmlFor="song" className="sr-only">
                שם השיר
              </Label>
              <Input
                id="song"
                value={song}
                maxLength={120}
                placeholder={t["requests.songPlaceholder"]}
                onChange={(e) => {
                  setSong(e.target.value);
                }}
                className={FIELD_CLASS}
              />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="min-w-0 flex-1 text-right">
                <Label htmlFor="song-name" className="sr-only">
                  השם שלכם
                </Label>
                <Input
                  id="song-name"
                  value={name}
                  maxLength={60}
                  placeholder={t["requests.namePlaceholder"]}
                  onChange={(e) => {
                    setName(e.target.value);
                  }}
                  className={FIELD_CLASS}
                />
              </div>
              <Button
                type="submit"
                disabled={sending}
                className="neon-glow inline-flex min-h-13 w-full whitespace-normal py-2 sm:w-auto items-center justify-center gap-2 rounded-xl bg-neon px-7 font-bold text-ink transition-transform hover:scale-[1.03] disabled:opacity-60"
              >
                <Send className="size-4" />
                {sending ? "שולח…" : t["requests.send"]}
              </Button>
            </div>

            {error.length > 0 && (
              <p className="rounded-xl bg-destructive/20 px-4 py-3 text-sm">{error}</p>
            )}
          </form>
        )}

        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {lines(t["requests.popular"]).map((item) => (
            <Button
              key={item}
              type="button"
              onClick={() => {
                setSong(item);
                setDone(false);
              }}
              variant="ghost"
              className="min-h-11 h-auto max-w-full whitespace-normal rounded-full border border-hero-foreground/15 px-3.5 py-1.5 text-sm text-hero-foreground/70 transition-all hover:border-neon/70 hover:bg-neon/10 hover:text-neon"
            >
              {item}
            </Button>
          ))}
        </div>
      </Container>
    </section>
  );
}
