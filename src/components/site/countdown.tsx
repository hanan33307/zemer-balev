import { useEffect, useState } from "react";
import type { ReactElement } from "react";

interface Parts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function partsUntil(target: Date, now: Date): Parts {
  const diff = Math.max(0, target.getTime() - now.getTime());
  const seconds = Math.floor(diff / 1000);
  return {
    days: Math.floor(seconds / 86_400),
    hours: Math.floor((seconds % 86_400) / 3600),
    minutes: Math.floor((seconds % 3600) / 60),
    seconds: seconds % 60,
  };
}

function Cell({ value, label }: { value: number; label: string }): ReactElement {
  return (
    <div className="relative flex min-w-[4.25rem] flex-col items-center overflow-hidden rounded-xl border border-neon/25 bg-ink/60 px-3 py-2.5 sm:min-w-20 sm:px-4">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent, color-mix(in oklch, var(--neon) 80%, transparent), transparent)",
        }}
      />
      <span
        key={value}
        dir="ltr"
        className="digit-flip mono-nums text-2xl font-semibold text-neon sm:text-3xl"
      >
        {String(value).padStart(2, "0")}
      </span>
      <span className="mt-1 text-[10px] tracking-wider text-hero-foreground/45 sm:text-[11px]">
        {label}
      </span>
    </div>
  );
}

export function Countdown({ target }: { target: Date }): ReactElement | null {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => {
      clearInterval(id);
    };
  }, []);

  if (now === null) {
    return null;
  }

  const parts = partsUntil(target, now);
  if (target.getTime() <= now.getTime()) {
    return <p className="text-lg font-medium text-neon">האירוע מתקיים עכשיו — מוזמנים להצטרף!</p>;
  }

  return (
    <div>
      <p className="mono-nums text-[11px] tracking-[0.18em] text-hero-foreground/45">
        T–MINUS
      </p>
      <div className="mt-2 flex gap-2 sm:gap-2.5" dir="rtl">
        <Cell value={parts.days} label="ימים" />
        <Cell value={parts.hours} label="שעות" />
        <Cell value={parts.minutes} label="דקות" />
        <Cell value={parts.seconds} label="שניות" />
      </div>
    </div>
  );
}
