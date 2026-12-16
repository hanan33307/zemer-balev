import type { ReactElement } from "react";

import { ACCENTS, HEX } from "@/lib/series";

// Colour choice: a few ready colours, any colour of one's own, and optionally "none".
export function AccentPicker({
  label,
  value,
  onChange,
  emptyLabel,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  // When given, a first choice that clears the colour (for example "the project's colour").
  emptyLabel?: string;
}): ReactElement {
  return (
    <fieldset className="grid gap-2">
      <legend className="text-sm font-medium">{label}</legend>
      <div className="flex flex-wrap items-center gap-2">
        {emptyLabel !== undefined && (
          <button
            type="button"
            aria-pressed={value === ""}
            onClick={() => {
              onChange("");
            }}
            className={`h-10 rounded-xl border px-3 text-sm ${
              value === "" ? "border-primary bg-primary/10 font-semibold" : "border-border"
            }`}
          >
            {emptyLabel}
          </button>
        )}
        {ACCENTS.map((accent) => (
          <button
            key={accent.hex}
            type="button"
            aria-label={accent.name}
            aria-pressed={value.toLowerCase() === accent.hex}
            onClick={() => {
              onChange(accent.hex);
            }}
            style={{ backgroundColor: accent.hex }}
            className={`size-10 rounded-full border-2 ${
              value.toLowerCase() === accent.hex ? "border-foreground" : "border-transparent"
            }`}
          />
        ))}
        <label className="inline-flex h-10 items-center gap-2 rounded-xl border border-border px-3 text-sm">
          צבע משלכם
          <input
            type="color"
            value={HEX.test(value) ? value : "#22d3ee"}
            onChange={(event) => {
              onChange(event.target.value);
            }}
            className="size-7 cursor-pointer border-0 bg-transparent p-0"
          />
        </label>
      </div>
    </fieldset>
  );
}
