import { useEffect, useRef } from "react";
import type { ReactElement } from "react";

// The very first visit starts with a dark stage, and spotlights that come on one after another.
// The class that lets it run is set before the first paint (see LIGHTS_SCRIPT in src/lib/theme.ts).
export function StageLights(): ReactElement {
  return (
    <div aria-hidden="true" className="stage-lights">
      <span className="light-beam light-beam-1" />
      <span className="light-beam light-beam-2" />
      <span className="light-beam light-beam-3" />
    </div>
  );
}

const BEAMS = [
  { id: "a", left: 12, delay: 0 },
  { id: "b", left: 84, delay: -2.5 },
  { id: "c", left: 34, delay: -4 },
  { id: "d", left: 63, delay: -1.2 },
];

// Swinging beams, one more of them each time the event gets nearer.
export function EnergyBeams({ energy }: { energy: number }): ReactElement {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {BEAMS.slice(0, energy).map((beam) => (
        <span
          key={beam.id}
          className="energy-beam"
          style={{ left: `${String(beam.left)}%`, animationDelay: `${String(beam.delay)}s` }}
        />
      ))}
    </div>
  );
}

const RING_MS = 1400;
const REST = "M20 0 Q 20 50 20 100";

function motionIsOff(): boolean {
  return (
    globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    globalThis.document.documentElement.classList.contains("a11y-still")
  );
}

// The line that joins the meetings, as a string: it swings when touched, and once when first seen.
export function TimelineString(): ReactElement {
  const box = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const frame = useRef(0);

  function pluck(at: number): void {
    if (motionIsOff()) {
      return;
    }
    globalThis.cancelAnimationFrame(frame.current);
    const begin = globalThis.performance.now();
    function draw(now: number): void {
      const age = now - begin;
      if (age >= RING_MS) {
        path.current?.setAttribute("d", REST);
        return;
      }
      const swing = Math.sin(age / 22) * 26 * (1 - age / RING_MS) ** 2;
      path.current?.setAttribute("d", `M20 0 Q ${(20 + swing).toFixed(2)} ${at.toFixed(1)} 20 100`);
      frame.current = globalThis.requestAnimationFrame(draw);
    }
    frame.current = globalThis.requestAnimationFrame(draw);
  }

  useEffect(() => {
    const node = box.current;
    const observer = new IntersectionObserver((entries) => {
      if (node !== null && entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        pluck(30);
      }
    });
    if (node !== null) {
      observer.observe(node);
    }
    return () => {
      observer.disconnect();
      globalThis.cancelAnimationFrame(frame.current);
    };
  }, []);

  return (
    <div
      ref={box}
      aria-hidden="true"
      onPointerEnter={(event) => {
        const area = event.currentTarget.getBoundingClientRect();
        pluck(Math.min(100, Math.max(0, ((event.clientY - area.top) / area.height) * 100)));
      }}
      className="absolute top-0 bottom-0 right-0 w-10 translate-x-1/2"
    >
      <svg viewBox="0 0 40 100" preserveAspectRatio="none" className="size-full overflow-visible">
        <path
          ref={path}
          d={REST}
          fill="none"
          stroke="var(--neon)"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}
