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
    <div className="flex min-w-16 flex-col items-center rounded-2xl border border-gold/25 bg-white/5 px-3 py-2 backdrop-blur-sm sm:min-w-20 sm:px-4 sm:py-3">
      <span
        dir="ltr"
        className="font-display text-2xl font-bold tabular-nums text-gold sm:text-3xl"
      >
        {String(value).padStart(2, "0")}
      </span>
      <span className="mt-0.5 text-[11px] text-hero-foreground/60 sm:text-xs">{label}</span>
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
    return (
      <p className="text-lg font-medium text-gold">האירוע מתקיים עכשיו — מוזמנים להצטרף!</p>
    );
  }

  return (
    <div>
      <p className="text-sm text-hero-foreground/60">נותרו עד האירוע</p>
      <div className="mt-2 flex gap-2 sm:gap-3" dir="rtl">
        <Cell value={parts.days} label="ימים" />
        <Cell value={parts.hours} label="שעות" />
        <Cell value={parts.minutes} label="דקות" />
        <Cell value={parts.seconds} label="שניות" />
      </div>
    </div>
  );
}
