import { CalendarDays } from "lucide-react";
import { createContext, useContext, useMemo, useState } from "react";
import type { ComponentProps, ReactElement } from "react";
import type { DayButton } from "react-day-picker";
import { getDateLib } from "react-day-picker/hebrew";
import { he } from "react-day-picker/locale";

import { Calendar, CalendarDayButton } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  daysInHebrewMonth,
  displayDateLabel,
  gregorianFromHebrew,
  hebrewDateText,
  hebrewLetters,
  hebrewParts,
  monthsForYear,
} from "@/lib/hebrew-date";
import { dayKey, jewishEventsBetween } from "@/lib/jewish-calendar";
import type { JewishEvent } from "@/lib/jewish-calendar";

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function toLocalInput(date: Date): string {
  return `${String(date.getFullYear())}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function parseLocalInput(value: string): Date | null {
  if (value.length === 0) {
    return null;
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

const hebrewDateLib = getDateLib({ locale: he });

const DEFAULT_TIME = "20:00";

const QUICK_TIMES = ["19:00", "19:30", "20:00", "20:30", "21:00", "21:30", "22:00", "22:30"];

// Every quarter hour of the day.
const ALL_TIMES = Array.from(
  { length: 96 },
  (_, i) => `${pad(Math.floor(i / 4))}:${pad((i % 4) * 15)}`,
);

const EMPTY_EVENTS: Array<JewishEvent> = [];

const LABEL_STYLE: Record<JewishEvent["kind"], string> = {
  parsha: "text-neon",
  roshChodesh: "text-violet",
  fast: "text-destructive",
  yomTov: "text-amber-300",
  holiday: "text-amber-200",
};

const EventsContext = createContext<Map<string, Array<JewishEvent>>>(new Map());

function shortLabel(event: JewishEvent): string {
  if (event.kind === "parsha") {
    return event.label.replace("פרשת ", "");
  }
  if (event.kind === "roshChodesh") {
    return event.label.replace("ראש חודש", "ר״ח");
  }
  return event.label
    .replace(/^חנוכה: יום (.+)$/u, "חנוכה $1")
    .replace(/^חנוכה: (.+?) נרות?$/u, "חנוכה $1")
    .replace("חול המועד", "חוה״מ");
}

function EventDayButton(props: ComponentProps<typeof DayButton>): ReactElement {
  const events = useContext(EventsContext).get(dayKey(props.day.date)) ?? EMPTY_EVENTS;
  return (
    <CalendarDayButton {...props} className="h-full w-full flex-col items-center justify-start gap-1 rounded-xl p-1.5">
      <div className="text-lg font-bold">{props.children}</div>
      {events.map((event) => (
        <div key={event.label} className={`w-full text-center text-[10px] leading-tight font-semibold break-words opacity-100 ${LABEL_STYLE[event.kind]}`}>
          {shortLabel(event)}
        </div>
      ))}
    </CalendarDayButton>
  );
}

const selectClass =
  "h-11 rounded-md border border-input bg-background px-3 text-base focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

export function HebrewDateField({
  value,
  onChange,
  onLabel,
}: {
  value: string;
  onChange: (next: string) => void;
  onLabel: (label: string) => void;
}): ReactElement {
  const [calendarOpen, setCalendarOpen] = useState(false);
  const current = parseLocalInput(value);
  const [shownMonth, setShownMonth] = useState<Date | null>(null);
  const shown = shownMonth ?? current ?? new Date();
  const monthEvents = useMemo(() => {
    const start = new Date(shown.getFullYear(), shown.getMonth(), shown.getDate() - 40);
    const end = new Date(shown.getFullYear(), shown.getMonth(), shown.getDate() + 45);
    return jewishEventsBetween(start, end);
  }, [shown]);
  const hasKind = (kind: JewishEvent["kind"]) => (day: Date): boolean =>
    (monthEvents.get(dayKey(day)) ?? EMPTY_EVENTS).some((event) => event.kind === kind);
  const currentEvents = current === null ? EMPTY_EVENTS : (jewishEventsBetween(current, current).get(dayKey(current)) ?? EMPTY_EVENTS);
  const timeValue = value.length >= 16 ? value.slice(11, 16) : "";
  const base = current ?? new Date();
  const parts = hebrewParts(base);
  const months = monthsForYear(parts.year);
  const years = [parts.year - 1, parts.year, parts.year + 1, parts.year + 2];
  const maxDay = daysInHebrewMonth(parts.month, parts.year);
  const days = Array.from({ length: maxDay }, (_, i) => i + 1);

  function apply(day: number, month: string, year: number): void {
    const safeMonths = monthsForYear(year);
    const safeMonth = safeMonths.includes(month) ? month : (safeMonths[0] ?? month);
    const safeDay = Math.min(day, daysInHebrewMonth(safeMonth, year));
    const found = gregorianFromHebrew(safeDay, safeMonth, year);
    if (found === null) {
      return;
    }
    found.setHours(base.getHours(), base.getMinutes(), 0, 0);
    onChange(toLocalInput(found));
    onLabel(displayDateLabel(found));
  }

  // A saved time that is not on a quarter hour still has to appear in the list.
  const timeOptions =
    timeValue.length === 0 || ALL_TIMES.includes(timeValue)
      ? ALL_TIMES
      : [timeValue, ...ALL_TIMES];

  function applyTime(time: string): void {
    applyCivil(`${toLocalInput(base).slice(0, 10)}T${time}`);
  }

  function applyCivil(next: string): void {
    onChange(next);
    const parsed = parseLocalInput(next);
    if (parsed !== null) {
      onLabel(displayDateLabel(parsed));
    }
  }

  return (
    <div className="rounded-2xl border border-neon/25 bg-background/60 p-4">
      <p className="flex items-center gap-2 text-sm font-semibold">
        <CalendarDays className="size-4 text-neon" />
        תאריך האירוע
      </p>

      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <div className="grid gap-1.5">
          <Label htmlFor="heb-day">יום</Label>
          <select
            id="heb-day"
            className={selectClass}
            value={parts.day}
            onChange={(e) => {
              apply(Math.trunc(Number(e.target.value)), parts.month, parts.year);
            }}
          >
            {days.map((d) => (
              <option key={d} value={d}>
                {`${hebrewLetters(d)} (${String(d)})`}
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-1.5">
          <Label htmlFor="heb-month">חודש</Label>
          <select
            id="heb-month"
            className={selectClass}
            value={parts.month}
            onChange={(e) => {
              apply(parts.day, e.target.value, parts.year);
            }}
          >
            {months.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-1.5">
          <Label htmlFor="heb-year">שנה</Label>
          <select
            id="heb-year"
            className={selectClass}
            value={parts.year}
            onChange={(e) => {
              apply(parts.day, parts.month, Math.trunc(Number(e.target.value)));
            }}
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {`${hebrewLetters(y)} (${String(y)})`}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <Label htmlFor="civil-date">בחירה מלוח שנה עברי</Label>
          <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
            <PopoverTrigger asChild>
              <button id="civil-date" type="button" className={`${selectClass} flex items-center justify-between gap-2 text-right`}>
                <span>{current === null ? "פתיחת לוח שנה" : hebrewDateText(current)}</span>
                <CalendarDays className="size-4 text-neon" />
              </button>
            </PopoverTrigger>
            <PopoverContent className="max-h-[88vh] w-[min(40rem,96vw)] overflow-y-auto p-3" align="center">
              <EventsContext.Provider value={monthEvents}>
              <Calendar
                mode="single"
                dir="rtl"
                className="w-full p-1 [--cell-size:2.6rem]"
                classNames={{
                  root: "w-full",
                  month_caption: "flex h-12 w-full items-center justify-center px-12",
                  caption_label: "text-lg font-bold",
                  weekdays: "mb-1 grid grid-cols-7 gap-1.5",
                  weekday: "py-1 text-center text-sm font-semibold text-neon",
                  week: "mt-1.5 grid grid-cols-7 gap-1.5",
                  day: "group/day relative aspect-auto h-[5.5rem] select-none rounded-xl border border-border/60 bg-card/50 p-0 text-center",
                  outside: "opacity-40",
                  today: "ring-2 ring-neon/60",
                }}
                components={{ DayButton: EventDayButton }}
                locale={he}
                dateLib={hebrewDateLib}
                formatters={{
                  formatDay: (day) => hebrewLetters(hebrewParts(day).day),
                  formatCaption: (captionMonth) => {
                    const caption = hebrewParts(captionMonth);
                    return `${caption.month} ${hebrewLetters(caption.year)}`;
                  },
                }}
                month={shown}
                onMonthChange={setShownMonth}
                modifiers={{
                  shabbat: (day) => day.getDay() === 6,
                  holiday: (day) => hasKind("yomTov")(day) || hasKind("holiday")(day),
                  roshChodesh: hasKind("roshChodesh"),
                  fast: hasKind("fast"),
                }}
                modifiersClassNames={{
                  shabbat: "border-neon/50!",
                  holiday: "bg-amber-400/20! border-amber-400/40!",
                  roshChodesh: "bg-violet/20! border-violet/50!",
                  fast: "bg-destructive/15! border-destructive/40!",
                }}
                {...(current === null ? {} : { selected: current })}
                onSelect={(day) => {
                  if (day === undefined) {
                    return;
                  }
                  const time = timeValue.length > 0 ? timeValue : DEFAULT_TIME;
                  applyCivil(`${String(day.getFullYear())}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}T${time}`);
                  setCalendarOpen(false);
                }}
              />
              </EventsContext.Provider>
            </PopoverContent>
          </Popover>
        </div>

        <div className="grid gap-1.5">
          <Label htmlFor="civil-time">שעה אחרת (רשימה)</Label>
          <select
            id="civil-time"
            className={selectClass}
            value={timeValue}
            onChange={(e) => {
              applyTime(e.target.value);
            }}
          >
            {timeValue.length === 0 && <option value="">בחירת שעה</option>}
            {timeOptions.map((time) => (
              <option key={time} value={time}>
                {time}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="mt-3 text-sm font-medium">שעות נפוצות</p>
      <div className="mt-2 grid grid-cols-4 gap-2">
        {QUICK_TIMES.map((time) => (
          <button
            key={time}
            type="button"
            aria-pressed={time === timeValue}
            onClick={() => {
              applyTime(time);
            }}
            className={`mono-nums h-11 rounded-xl border text-base font-semibold ${
              time === timeValue
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background"
            }`}
          >
            {time}
          </button>
        ))}
      </div>

      <p className="mono-nums mt-3 rounded-xl bg-secondary px-3 py-2 text-sm">
        {current === null
          ? "בחרו תאריך — השדות מתעדכנים זה מזה"
          : `${hebrewDateText(current)} · ${displayDateLabel(current)}${currentEvents.length > 0 ? ` · ${currentEvents.map((event) => event.label).join(" · ")}` : ""}`}
      </p>
    </div>
  );
}
