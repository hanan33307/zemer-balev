import type { PointerEvent, ReactElement } from "react";

// Tells a ".spotlight" card where the mouse is, so its glow can follow it.
export function followPointer(event: PointerEvent<HTMLElement>): void {
  const card = event.currentTarget;
  const box = card.getBoundingClientRect();
  card.style.setProperty("--mx", `${String(event.clientX - box.left)}px`);
  card.style.setProperty("--my", `${String(event.clientY - box.top)}px`);
}

const NOTES = [
  { id: "a", symbol: "♪", left: 6, delay: 0, duration: 11, size: 28 },
  { id: "b", symbol: "♫", left: 19, delay: 4.5, duration: 13, size: 22 },
  { id: "c", symbol: "♩", left: 33, delay: 2, duration: 10, size: 20 },
  { id: "d", symbol: "♬", left: 52, delay: 7, duration: 14, size: 30 },
  { id: "e", symbol: "♪", left: 68, delay: 1, duration: 12, size: 20 },
  { id: "f", symbol: "♫", left: 81, delay: 5.5, duration: 11, size: 26 },
  { id: "g", symbol: "♩", left: 93, delay: 3, duration: 15, size: 22 },
];

export function FloatingNotes(): ReactElement {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {NOTES.map((note) => (
        <span
          key={note.id}
          className="floating-note text-neon"
          style={{
            left: `${String(note.left)}%`,
            fontSize: `${String(note.size)}px`,
            animationDelay: `${String(note.delay)}s`,
            animationDuration: `${String(note.duration)}s`,
          }}
        >
          {note.symbol}
        </span>
      ))}
    </div>
  );
}

const SPARK_COLORS = ["var(--neon)", "var(--violet)", "#facc15", "#ffffff"];

const SPARKS = Array.from({ length: 32 }, (_, index) => ({
  id: `spark-${String(index)}`,
  angle: (360 / 32) * index,
  delay: (index % 4) * 0.08,
  color: SPARK_COLORS[index % SPARK_COLORS.length] ?? "#ffffff",
  far: index % 2 === 0,
}));

export function Celebration(): ReactElement {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
    >
      {SPARKS.map((spark) => (
        <span
          key={spark.id}
          className="absolute size-0"
          style={{ transform: `rotate(${String(spark.angle)}deg)` }}
        >
          <span
            className={spark.far ? "spark spark-far" : "spark"}
            style={{ background: spark.color, animationDelay: `${String(spark.delay)}s` }}
          />
        </span>
      ))}
    </div>
  );
}
