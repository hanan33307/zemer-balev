import { CircleCheck } from "lucide-react";
import { useEffect, useState } from "react";
import type { ReactElement } from "react";

import { useTexts } from "@/components/site/design-context";
import { Reveal, SectionHead } from "@/components/site/stage-decor";
import { sendVote } from "@/lib/api";
import type { PublicVote, VoteChoice } from "@/lib/community";
import { deviceId, keep, recall } from "@/lib/device";

// The vote on the opening tune. One answer per device; choosing another one replaces it.
export function TuneVote({ vote }: { vote: PublicVote }): ReactElement {
  const t = useTexts();
  const [options, setOptions] = useState<Array<VoteChoice>>(vote.options);
  const [mine, setMine] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const memoryKey = `vote:${vote.round}`;

  useEffect(() => {
    setMine(recall(memoryKey));
  }, [memoryKey]);

  const total = options.reduce((sum, option) => sum + (option.votes ?? 0), 0);

  async function choose(option: string): Promise<void> {
    setError("");
    setBusy(true);
    try {
      const result = await sendVote({ data: { round: vote.round, option, device: deviceId() } });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      keep(memoryKey, option);
      setMine(option);
      setOptions(result.options);
    } catch {
      setError("אין חיבור כרגע. נסו שוב.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section id="vote" className="scroll-mt-24">
      <Reveal>
        <SectionHead index={t["vote.label"]} title={vote.question} subtitle={t["vote.subtitle"]} />
      </Reveal>
      <ul className="mx-auto mt-6 grid max-w-3xl gap-3 sm:grid-cols-2">
        {options.map((option) => {
          const percent =
            option.votes === null || total === 0 ? 0 : Math.round((option.votes / total) * 100);
          return (
            <li key={option.id} className="min-w-0">
              <button
                type="button"
                disabled={busy}
                aria-pressed={mine === option.id}
                onClick={() => {
                  void choose(option.id);
                }}
                className={`relative flex min-h-16 w-full items-center gap-3 overflow-hidden rounded-2xl border-2 bg-card px-4 py-3 text-right text-lg font-bold transition-colors ${
                  mine === option.id ? "border-primary" : "border-border hover:border-neon/60"
                }`}
              >
                {option.votes !== null && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 right-0 bottom-0 bg-primary/15"
                    style={{ width: `${String(percent)}%` }}
                  />
                )}
                <span className="relative min-w-0 flex-1 break-words">{option.label}</span>
                {option.votes !== null && (
                  <span className="relative shrink-0 text-sm">{`${String(percent)}%`}</span>
                )}
                {mine === option.id && (
                  <CircleCheck className="relative size-6 shrink-0 text-primary" />
                )}
              </button>
            </li>
          );
        })}
      </ul>
      {mine.length > 0 && error.length === 0 && (
        <p role="status" className="mt-4 text-center font-semibold text-primary">
          {t["vote.done"]}
        </p>
      )}
      {error.length > 0 && (
        <p role="alert" className="mt-4 text-center font-semibold text-destructive">
          {error}
        </p>
      )}
    </section>
  );
}
