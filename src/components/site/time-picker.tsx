import { ChevronDown, ChevronUp, Clock } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ReactElement } from "react";

import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { parseTime, shiftHours, shiftQuarters } from "@/lib/time-input";

const START_TIME = "20:00";
// How far a finger has to travel to move one step.
const DRAG_STEP = 28;
const ARROW = "flex h-10 w-full items-center justify-center rounded-lg hover:bg-secondary";
const NEIGHBOUR = "mono-nums h-9 w-full text-lg text-muted-foreground";

function Wheel({
  label,
  previous,
  current,
  next,
  onStep,
}: {
  label: string;
  previous: string;
  current: string;
  next: string;
  onStep: (steps: number) => void;
}): ReactElement {
  const box = useRef<HTMLDivElement>(null);
  const step = useRef(onStep);
  const dragFrom = useRef<number | null>(null);
  step.current = onStep;

  // Attached by hand: the page must not scroll while the wheel turns.
  useEffect(() => {
    const element = box.current;
    function onWheel(event: WheelEvent): void {
      event.preventDefault();
      if (event.deltaY !== 0) {
        step.current(event.deltaY > 0 ? 1 : -1);
      }
    }
    element?.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      element?.removeEventListener("wheel", onWheel);
    };
  }, []);

  return (
    <div className="text-center">
      <p className="mb-1 text-sm font-semibold">{label}</p>
      <div
        ref={box}
        className="w-24 touch-none select-none rounded-xl border border-border p-1"
        onPointerDown={(e) => {
          dragFrom.current = e.clientY;
        }}
        onPointerMove={(e) => {
          if (dragFrom.current === null || e.buttons === 0) {
            return;
          }
          const moved = dragFrom.current - e.clientY;
          if (Math.abs(moved) >= DRAG_STEP) {
            dragFrom.current = e.clientY;
            onStep(moved > 0 ? 1 : -1);
          }
        }}
        onPointerUp={() => {
          dragFrom.current = null;
        }}
      >
        <button
          type="button"
          aria-label={`${label}: הקודם`}
          onClick={() => {
            onStep(-1);
          }}
          className={ARROW}
        >
          <ChevronUp className="size-5" />
        </button>
        <p className={`${NEIGHBOUR} leading-9`}>{previous}</p>
        <p className="mono-nums rounded-lg bg-primary py-1 text-3xl font-bold text-primary-foreground">
          {current}
        </p>
        <p className={`${NEIGHBOUR} leading-9`}>{next}</p>
        <button
          type="button"
          aria-label={`${label}: הבא`}
          onClick={() => {
            onStep(1);
          }}
          className={ARROW}
        >
          <ChevronDown className="size-5" />
        </button>
      </div>
    </div>
  );
}

export function TimePicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (time: string) => void;
}): ReactElement {
  const [typed, setTyped] = useState<string | null>(null);
  const [invalid, setInvalid] = useState(false);
  const [open, setOpen] = useState(false);
  const shown = value.length > 0 ? value : START_TIME;
  const hours = shown.slice(0, 2);
  const minutes = shown.slice(3, 5);

  function pick(time: string): void {
    setTyped(null);
    setInvalid(false);
    onChange(time);
  }

  // Called when the owner leaves the field or presses Enter.
  function finishTyping(): void {
    if (typed === null || typed.trim().length === 0) {
      setTyped(null);
      return;
    }
    const time = parseTime(typed);
    if (time === null) {
      setTyped(null);
      setInvalid(true);
      return;
    }
    pick(time);
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-1.5">
      <Label htmlFor="civil-time">שעה</Label>
      <div className="flex gap-2">
        <input
          id="civil-time"
          type="text"
          inputMode="numeric"
          dir="ltr"
          maxLength={5}
          placeholder="20:30"
          value={typed ?? value}
          onFocus={(e) => {
            e.target.select();
          }}
          onChange={(e) => {
            const next = e.target.value;
            setInvalid(false);
            setTyped(next);
            // A full four digit time takes effect right away.
            const complete = /^\d{2}[:.]?\d{2}$/u.test(next) ? parseTime(next) : null;
            if (complete !== null) {
              onChange(complete);
            }
          }}
          onBlur={finishTyping}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              finishTyping();
            }
          }}
          className="mono-nums h-11 min-w-0 flex-1 rounded-md border border-input bg-background px-3 text-center text-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        />
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              className="inline-flex h-11 items-center gap-2 rounded-md border border-input bg-background px-4 font-medium"
            >
              <Clock className="size-4 text-neon" />
              שעון
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-3" align="center">
            <div dir="ltr" className="flex gap-3">
              <Wheel
                label="שעות"
                previous={shiftHours(shown, -1).slice(0, 2)}
                current={hours}
                next={shiftHours(shown, 1).slice(0, 2)}
                onStep={(steps) => {
                  pick(shiftHours(shown, steps));
                }}
              />
              <Wheel
                label="דקות"
                previous={shiftQuarters(shown, -1).slice(3, 5)}
                current={minutes}
                next={shiftQuarters(shown, 1).slice(3, 5)}
                onStep={(steps) => {
                  pick(shiftQuarters(shown, steps));
                }}
              />
            </div>
            <button
              type="button"
              onClick={() => {
                pick(shown);
                setOpen(false);
              }}
              className="mt-3 h-11 w-full rounded-xl bg-primary font-semibold text-primary-foreground"
            >
              אישור
            </button>
          </PopoverContent>
        </Popover>
      </div>
      {invalid && (
        <p role="alert" className="text-sm text-destructive">
          לא זיהיתי שעה. אפשר להקליד למשל 20:30
        </p>
      )}
    </div>
  );
}
