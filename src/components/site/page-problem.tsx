import { Home, RotateCcw } from "lucide-react";
import type { ReactElement, ReactNode } from "react";

import { useTexts } from "@/components/site/design-context";
import { EqualizerBars, GridBackdrop } from "@/components/site/stage-decor";

const BUTTON =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 font-semibold transition-colors";

// A whole-screen notice in the look of the top of the home page.
function Notice({
  big,
  title,
  text,
  children,
}: {
  big: string;
  title: string;
  text: string;
  children: ReactNode;
}): ReactElement {
  const t = useTexts();
  return (
    <main
      id="main-content"
      className="console stage relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-16 text-center text-hero-foreground"
    >
      <GridBackdrop />
      <div className="relative max-w-md">
        <p className="font-display text-lg font-bold">{t["brand.name"]}</p>
        <p dir="ltr" className="neon-text mono-nums mt-6 text-7xl font-semibold sm:text-8xl">
          {big}
        </p>
        <h1 className="mt-4 font-display text-2xl font-extrabold sm:text-3xl">{title}</h1>
        <p className="mt-3 text-hero-foreground/75">{text}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">{children}</div>
      </div>
      <EqualizerBars className="absolute inset-x-0 bottom-0 h-20 opacity-60" />
    </main>
  );
}

export function NotFoundPage(): ReactElement {
  return (
    <Notice
      big="404"
      title="העמוד לא נמצא"
      text="ייתכן שהקישור ישן או שנפלה בו טעות. כל האירועים והעדכונים מחכים בדף הבית."
    >
      <a href="/" className={`${BUTTON} bg-primary text-primary-foreground hover:bg-primary/90`}>
        <Home className="size-5" />
        לדף הבית
      </a>
    </Notice>
  );
}

export function ErrorPage({ onRetry }: { onRetry: () => void }): ReactElement {
  return (
    <Notice
      big="אופס"
      title="העמוד לא נטען"
      text="משהו השתבש אצלנו. אפשר לנסות שוב, או לחזור לדף הבית."
    >
      <button
        type="button"
        onClick={onRetry}
        className={`${BUTTON} bg-primary text-primary-foreground hover:bg-primary/90`}
      >
        <RotateCcw className="size-5" />
        לנסות שוב
      </button>
      <a href="/" className={`${BUTTON} border border-hero-foreground/30 hover:bg-white/10`}>
        <Home className="size-5" />
        לדף הבית
      </a>
    </Notice>
  );
}
