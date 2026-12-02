import { CalendarDays } from "lucide-react";
import { useState } from "react";
import type { ReactElement } from "react";
import { getDateLib } from "react-day-picker/hebrew";
import { he } from "react-day-picker/locale";

import { Calendar } from "@/components/ui/calendar";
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
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                dir="rtl"
                locale={he}
                dateLib={hebrewDateLib}
                formatters={{
                  formatDay: (day) => hebrewLetters(hebrewParts(day).day),
                  formatCaption: (month) => {
                    const caption = hebrewParts(month);
                    return `${caption.month} ${hebrewLetters(caption.year)}`;
                  },
                }}
                {...(current === null ? {} : { selected: current, defaultMonth: current })}
                onSelect={(day) => {
                  if (day === undefined) {
                    return;
                  }
                  const time = timeValue.length > 0 ? timeValue : DEFAULT_TIME;
                  applyCivil(`${String(day.getFullYear())}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}T${time}`);
                  setCalendarOpen(false);
                }}
              />
            </PopoverContent>
          </Popover>
        </div>

        <div className="grid gap-1.5">
          <Label htmlFor="civil-time">שעה</Label>
          <input
            id="civil-time"
            type="time"
            className={selectClass}
            value={timeValue}
            onChange={(e) => {
              const date = toLocalInput(base).slice(0, 10);
              applyCivil(`${date}T${e.target.value.length > 0 ? e.target.value : DEFAULT_TIME}`);
            }}
          />
        </div>
      </div>

      <p className="mono-nums mt-3 rounded-xl bg-secondary px-3 py-2 text-sm">
        {current === null
          ? "בחרו תאריך — השדות מתעדכנים זה מזה"
          : `${hebrewDateText(current)} · ${displayDateLabel(current)}`}
      </p>
    </div>
  );
}
