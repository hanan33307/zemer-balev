import { useEffect, useRef, useState } from "react";
import type { ReactElement, ReactNode } from "react";

const BAR_COUNT = 56;

function barHeight(index: number): number {
  const wave = Math.sin(index * 0.55) * 0.5 + Math.sin(index * 1.7) * 0.3;
  return 18 + Math.abs(wave) * 70;
}

export function EqualizerBars({ className = "" }: { className?: string }): ReactElement {
  const bars = Array.from({ length: BAR_COUNT }, (_, i) => i);
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none flex items-end justify-center gap-[3px] ${className}`}
    >
      {bars.map((i) => (
        <span
          key={i}
          className="animate-eq-bar w-[3px] rounded-t-full sm:w-[4px]"
          style={{
            height: `${String(barHeight(i))}px`,
            background: "linear-gradient(to top, var(--neon), var(--violet))",
            opacity: 0.55,
            animationDelay: `${String((i % 14) * 0.09)}s`,
            animationDuration: `${String(1 + (i % 6) * 0.2)}s`,
          }}
        />
      ))}
    </div>
  );
}

export function Container({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}): ReactElement {
  return (
    <div className={`mx-auto min-w-0 w-full max-w-7xl px-4 sm:px-6 ${className}`}>{children}</div>
  );
}

export type BandTone = "plain" | "soft" | "stage";

// Full-width strips that alternate down the home page, so neighbouring sections stay apart.
// "stage" is the spotlit one: graphite in dark mode, a soft sky blue in light mode.
const BAND_TONES: Record<BandTone, string> = {
  plain: "",
  soft: "band-soft",
  stage: "console stage text-hero-foreground",
};

export function Band({
  children,
  tone = "plain",
  className = "py-10 sm:py-20",
}: {
  children: ReactNode;
  tone?: BandTone;
  className?: string;
}): ReactElement {
  return (
    <div className={`${BAND_TONES[tone]} ${className}`}>
      <Container>{children}</Container>
    </div>
  );
}

export function GridBackdrop(): ReactElement {
  return <div aria-hidden="true" className="grid-rule pointer-events-none absolute inset-0" />;
}

export function ScanSweep(): ReactElement {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="animate-sweep absolute inset-y-0 left-0 w-1/3 blur-2xl"
        style={{
          background:
            "linear-gradient(90deg, transparent, color-mix(in oklch, var(--neon) 18%, transparent), transparent)",
        }}
      />
    </div>
  );
}

export function WaveLine({ className = "" }: { className?: string }): ReactElement {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 40"
      preserveAspectRatio="none"
      className={`w-full ${className}`}
    >
      <path
        d="M0 20 Q 12 4 25 20 T 50 20 T 75 20 T 100 20 T 125 20 T 150 20 T 175 20 T 200 20 T 225 20 T 250 20 T 275 20 T 300 20 T 325 20 T 350 20 T 375 20 T 400 20"
        fill="none"
        stroke="var(--neon)"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.55"
        className="animate-wave"
      />
    </svg>
  );
}

export function WaveRule({ className = "" }: { className?: string }): ReactElement {
  return (
    <div aria-hidden="true" className={`flex items-center justify-center gap-3 ${className}`}>
      <span className="neon-rule h-px flex-1" />
      <span className="animate-glow-pulse size-1.5 rounded-full bg-neon" />
      <span className="neon-rule h-px flex-1" />
    </div>
  );
}

export function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}): ReactElement {
  const ref = useRef<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = ref.current;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShown(true);
            observer.disconnect();
          }
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    if (node !== null) {
      observer.observe(node);
    }
    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal ${shown ? "is-in" : ""} ${className}`}
      style={{ transitionDelay: `${String(delay)}ms` }}
    >
      {children}
    </div>
  );
}

export function SectionHead({
  index,
  title,
  subtitle = "",
}: {
  index: string;
  title: string;
  subtitle?: string;
}): ReactElement {
  return (
    <div className="text-center">
      {index !== "" && (
        <p className="mono-nums inline-flex items-center gap-2 text-xs tracking-widest text-neon">
          <span className="animate-glow-pulse size-1.5 rounded-full bg-neon" />
          <span className="section-number">{index}</span>
        </p>
      )}
      <h2 className="mt-2 font-display text-2xl font-extrabold tracking-normal sm:text-4xl">
        {title}
      </h2>
      {subtitle.length > 0 && <p className="mt-2 text-muted-foreground">{subtitle}</p>}
      <WaveRule className="mx-auto mt-5 max-w-[14rem]" />
    </div>
  );
}
