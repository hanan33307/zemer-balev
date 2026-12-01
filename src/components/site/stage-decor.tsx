import type { ReactElement } from "react";

const BAR_COUNT = 48;

function barHeight(index: number): number {
  const wave = Math.sin(index * 0.55) * 0.5 + Math.sin(index * 1.7) * 0.3;
  return 26 + Math.abs(wave) * 62;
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
          className="animate-eq-bar w-[3px] rounded-full bg-gold/60 sm:w-[5px]"
          style={{
            height: `${String(barHeight(i))}px`,
            animationDelay: `${String((i % 12) * 0.11)}s`,
            animationDuration: `${String(1.1 + (i % 5) * 0.22)}s`,
          }}
        />
      ))}
    </div>
  );
}

const NOTES = [
  { glyph: "♪", start: 12, delay: 0, size: 22 },
  { glyph: "♫", start: 28, delay: 2.4, size: 30 },
  { glyph: "♩", start: 46, delay: 4.8, size: 18 },
  { glyph: "♬", start: 68, delay: 1.6, size: 26 },
  { glyph: "♪", start: 84, delay: 6.2, size: 20 },
];

export function FloatingNotes(): ReactElement {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {NOTES.map((note) => (
        <span
          key={`${note.glyph}-${String(note.start)}`}
          className="animate-float-note absolute bottom-10 text-gold/35"
          style={{
            insetInlineStart: `${String(note.start)}%`,
            fontSize: `${String(note.size)}px`,
            animationDelay: `${String(note.delay)}s`,
          }}
        >
          {note.glyph}
        </span>
      ))}
    </div>
  );
}

export function WaveRule({ className = "" }: { className?: string }): ReactElement {
  return (
    <div aria-hidden="true" className={`flex items-center justify-center gap-3 ${className}`}>
      <span className="gold-rule h-px flex-1" />
      <span className="text-gold/70">♪</span>
      <span className="gold-rule h-px flex-1" />
    </div>
  );
}
