import type { ReactElement } from "react";

import { useTexts } from "@/components/site/design-context";
import { Reveal } from "@/components/site/stage-decor";
import type { PublicMeter } from "@/lib/community";

// How many have joined so far, on the way to the goal set in the admin area.
export function JoinMeter({
  meter,
  joinTarget,
}: {
  meter: PublicMeter;
  // Where the button leads; null when that part of the page is switched off.
  joinTarget: string | null;
}): ReactElement {
  const t = useTexts();
  const left = Math.max(0, meter.goal - meter.count);
  const percent = Math.min(100, Math.round((meter.count / meter.goal) * 100));
  return (
    <section id="meter" className="scroll-mt-24">
      <Reveal>
        <div className="rounded-3xl border border-neon/30 bg-card p-5 text-center sm:p-8">
          <h2 className="font-display text-2xl font-extrabold sm:text-3xl">{t["meter.title"]}</h2>
          <p className="mt-2 text-lg font-semibold text-primary">
            {left === 0
              ? t["meter.done"]
              : t["meter.left"]
                  .replace("{מספר}", String(left))
                  .replace("{יעד}", String(meter.goal))}
          </p>
          <div
            role="progressbar"
            aria-label={t["meter.title"]}
            aria-valuemin={0}
            aria-valuemax={meter.goal}
            aria-valuenow={Math.min(meter.count, meter.goal)}
            className="mx-auto mt-5 h-6 max-w-2xl overflow-hidden rounded-full border border-border bg-secondary"
          >
            <div className="meter-fill h-full" style={{ width: `${String(percent)}%` }} />
          </div>
          <p className="mx-auto mt-2 flex max-w-2xl justify-between text-sm font-semibold text-muted-foreground">
            <span>{meter.count}</span>
            <span>{meter.goal}</span>
          </p>
          {joinTarget !== null && (
            <a
              href={joinTarget}
              className="mt-4 inline-flex min-h-12 items-center rounded-full bg-primary px-7 py-2 font-bold text-primary-foreground"
            >
              {t["meter.button"]}
            </a>
          )}
        </div>
      </Reveal>
    </section>
  );
}
