import { CalendarPlus, Pencil, Plus, Save, Trash2, Upload, X } from "lucide-react";
import { useState } from "react";
import type { ReactElement } from "react";

import { AccentPicker } from "@/components/site/accent-picker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { deleteSeries, saveSeries } from "@/lib/api";
import type { PublicEvent } from "@/lib/api";
import { photoUrl } from "@/lib/gallery";
import { photoToDataUrl } from "@/lib/image-file";
import { BLANK_SERIES, NUMBER_MARK, seriesInputSchema } from "@/lib/series";
import type { Series } from "@/lib/series";

const SMALL =
  "inline-flex h-10 items-center gap-1.5 rounded-xl border border-border px-3 text-sm disabled:opacity-40";

function meetings(count: number): string {
  if (count === 0) {
    return "אין עדיין מפגשים";
  }
  return count === 1 ? "מפגש אחד" : `${String(count)} מפגשים`;
}

interface Draft {
  id: string | null;
  emblem: string;
  fields: Omit<Series, "id" | "emblem">;
}

function draftOf(series: Series | null): Draft {
  if (series === null) {
    return { id: null, emblem: "", fields: BLANK_SERIES };
  }
  const { id, emblem, ...fields } = series;
  return { id, emblem, fields };
}

function Text({
  id,
  label,
  value,
  onChange,
  placeholder = "",
  max = 160,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  max?: number;
}): ReactElement {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        value={value}
        maxLength={max}
        placeholder={placeholder}
        onChange={(event) => {
          onChange(event.target.value);
        }}
        className="h-11 bg-background"
      />
    </div>
  );
}

// The projects: a name, a look of its own, and the details every meeting of it starts from.
export function SeriesPanel({
  series,
  events,
  onChanged,
  onAdd,
}: {
  series: Array<Series>;
  events: Array<PublicEvent>;
  onChanged: () => void;
  onAdd: (series: Series) => void;
}): ReactElement {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [picture, setPicture] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [applyTo, setApplyTo] = useState<"none" | "future" | "all">("none");
  const [notice, setNotice] = useState("");

  function change(next: Partial<Draft["fields"]>): void {
    setDraft((before) =>
      before === null ? before : { ...before, fields: { ...before.fields, ...next } },
    );
  }

  function open(next: Series | null): void {
    setDraft(draftOf(next));
    setPicture("");
    setError("");
    setNotice("");
    setApplyTo("none");
  }

  async function save(): Promise<void> {
    if (draft === null) {
      return;
    }
    setError("");
    const parsed = seriesInputSchema.safeParse({
      ...draft.fields,
      id: draft.id,
      keepEmblem: draft.emblem.length > 0 && picture.length === 0,
      applyTo,
      picture,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "נא לבדוק את הפרטים");
      return;
    }
    setBusy(true);
    const result = await saveSeries({ data: parsed.data });
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setDraft(null);
    setNotice(
      applyTo === "none"
        ? "הפרויקט נשמר."
        : `הפרויקט נשמר. הפרטים הכלליים עודכנו: ${meetings(result.changed ?? 0)}.`,
    );
    setApplyTo("none");
    onChanged();
  }

  async function remove(item: Series): Promise<void> {
    if (
      !globalThis.confirm(`למחוק את הפרויקט "${item.name}"? האירועים שלו יישארו כאירועים רגילים.`)
    ) {
      return;
    }
    setBusy(true);
    const result = await deleteSeries({ data: { id: item.id } });
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onChanged();
  }

  const shownEmblem =
    picture.length > 0
      ? picture
      : draft !== null && draft.emblem.length > 0
        ? photoUrl(draft.emblem)
        : "";

  return (
    <section className="grid gap-4 rounded-3xl border border-border bg-card p-5">
      <div>
        <h3 className="font-display text-lg font-bold">פרויקטים (מפגשים קבועים)</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          מגדירים פעם אחת את הפרטים הקבועים. "הוספת מפגש" פותחת אירוע שכבר מלא בהם, עם המספר והתאריך
          הבאים. ההסבר לגולשים על הפרויקט נכתב במקום אחר: עריכת האתר ← הסבר על הפרויקט.
        </p>
      </div>

      {notice.length > 0 && draft === null && (
        <p role="status" className="rounded-xl bg-primary/10 px-4 py-3 text-sm text-primary">
          {notice}
        </p>
      )}
      {error.length > 0 && draft === null && (
        <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}

      {series.length === 0 && draft === null && (
        <p className="text-sm text-muted-foreground">עדיין אין פרויקטים.</p>
      )}

      <ul className="grid gap-3">
        {series.map((item) => {
          const count = events.filter((event) => event.project === item.id).length;
          return (
            <li
              key={item.id}
              className="flex flex-wrap items-center gap-3 rounded-2xl border border-border p-3"
            >
              <span
                aria-hidden="true"
                style={{ backgroundColor: item.accent.length > 0 ? item.accent : "#22d3ee" }}
                className="size-6 shrink-0 rounded-full"
              />
              {item.emblem.length > 0 && (
                <img
                  src={photoUrl(item.emblem)}
                  alt=""
                  className="size-10 rounded-lg object-cover"
                />
              )}
              <div className="min-w-40 flex-1">
                <p className="font-semibold">{item.name}</p>
                <p className="text-sm text-muted-foreground">{meetings(count)}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onAdd(item);
                }}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
              >
                <CalendarPlus className="size-4" />
                הוספת מפגש
              </button>
              <button
                type="button"
                onClick={() => {
                  open(item);
                }}
                className={SMALL}
              >
                <Pencil className="size-4" />
                עריכה
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  void remove(item);
                }}
                className={SMALL}
              >
                <Trash2 className="size-4" />
                מחיקה
              </button>
            </li>
          );
        })}
      </ul>

      {draft === null ? (
        <button
          type="button"
          onClick={() => {
            open(null);
          }}
          className="inline-flex h-11 items-center gap-2 justify-self-start rounded-xl border border-primary px-5 font-semibold text-primary"
        >
          <Plus className="size-4" />
          פרויקט חדש
        </button>
      ) : (
        <div className="grid gap-4 rounded-2xl border border-border p-4">
          <div className="flex items-center justify-between gap-3">
            <h4 className="font-display font-bold">
              {draft.id === null ? "פרויקט חדש" : "עריכת פרויקט"}
            </h4>
            <button
              type="button"
              aria-label="סגירה"
              onClick={() => {
                setDraft(null);
              }}
              className="inline-flex size-10 items-center justify-center rounded-full border border-border"
            >
              <X className="size-5" />
            </button>
          </div>

          <fieldset className="grid gap-4 rounded-2xl border border-border p-4">
            <legend className="px-2 font-display font-bold">1. הזהות של הפרויקט</legend>
            <Text
              id="srs-name"
              label="שם הפרויקט"
              value={draft.fields.name}
              max={60}
              placeholder="זיץ חודשי"
              onChange={(name) => {
                change({ name });
              }}
            />
            <AccentPicker
              label="הצבע של הפרויקט"
              value={draft.fields.accent}
              onChange={(accent) => {
                change({ accent });
              }}
            />
            <div className="grid gap-2">
              <p className="text-sm font-medium">סמל (לא חובה, מחליף את הלוגו בהזמנות)</p>
              {shownEmblem.length > 0 && (
                <img
                  src={shownEmblem}
                  alt=""
                  className="h-24 w-auto max-w-full justify-self-start rounded-xl bg-secondary object-contain"
                />
              )}
              <div className="flex flex-wrap gap-2">
                <label className={`${SMALL} cursor-pointer`}>
                  <Upload className="size-4" />
                  בחירת תמונה
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    onChange={(event) => {
                      const input = event.currentTarget;
                      const file = input.files?.[0];
                      input.value = "";
                      if (file === undefined) {
                        return;
                      }
                      void photoToDataUrl(file).then(
                        (url) => {
                          setPicture(url);
                          return null;
                        },
                        () => {
                          setError("לא הצלחנו לקרוא את התמונה. נסו קובץ JPG או PNG אחר.");
                          return null;
                        },
                      );
                    }}
                  />
                </label>
                {shownEmblem.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setPicture("");
                      setDraft((before) => (before === null ? before : { ...before, emblem: "" }));
                    }}
                    className={SMALL}
                  >
                    <Trash2 className="size-4" />
                    הסרת הסמל
                  </button>
                )}
              </div>
            </div>
          </fieldset>

          <fieldset className="grid gap-4 rounded-2xl border border-border p-4">
            <legend className="px-2 font-display font-bold">2. הפרטים הקבועים של כל מפגש</legend>
            <Text
              id="srs-title"
              label={`כותרת (במקום המספר כתבו ${NUMBER_MARK})`}
              value={draft.fields.title}
              placeholder={`מפגש ${NUMBER_MARK}`}
              onChange={(title) => {
                change({ title });
              }}
            />
            <Text
              id="srs-kicker"
              label="כותרת משנה"
              value={draft.fields.kicker}
              max={80}
              onChange={(kicker) => {
                change({ kicker });
              }}
            />
            <div className="grid gap-1.5">
              <Label htmlFor="srs-desc">תיאור</Label>
              <Textarea
                id="srs-desc"
                value={draft.fields.description}
                maxLength={600}
                rows={4}
                onChange={(event) => {
                  change({ description: event.target.value });
                }}
                className="bg-background"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor="srs-time">שעת התחלה רגילה</Label>
                <Input
                  id="srs-time"
                  type="time"
                  value={draft.fields.time}
                  onChange={(event) => {
                    change({ time: event.target.value });
                  }}
                  className="h-11 bg-background"
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="srs-weeks">כל כמה שבועות מתקיים מפגש</Label>
                <Input
                  id="srs-weeks"
                  type="number"
                  min={1}
                  max={12}
                  value={String(draft.fields.weeks)}
                  onChange={(event) => {
                    change({ weeks: Number(event.target.value) });
                  }}
                  className="h-11 bg-background"
                />
              </div>
            </div>
            <Text
              id="srs-timelabel"
              label="נוסח השעה (לא חובה, במקום השעה הרגילה)"
              value={draft.fields.timeLabel}
              max={80}
              onChange={(timeLabel) => {
                change({ timeLabel });
              }}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Text
                id="srs-venue"
                label="שם המקום"
                value={draft.fields.venue}
                max={120}
                onChange={(venue) => {
                  change({ venue });
                }}
              />
              <Text
                id="srs-city"
                label="עיר"
                value={draft.fields.city}
                max={80}
                onChange={(city) => {
                  change({ city });
                }}
              />
            </div>
            <Text
              id="srs-address"
              label="כתובת (לניווט)"
              value={draft.fields.address}
              max={200}
              onChange={(address) => {
                change({ address });
              }}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Text
                id="srs-price"
                label="מחיר או כניסה"
                value={draft.fields.price}
                max={40}
                onChange={(price) => {
                  change({ price });
                }}
              />
              <Text
                id="srs-doors"
                label="פתיחת דלתות"
                value={draft.fields.doors}
                max={10}
                onChange={(doors) => {
                  change({ doors });
                }}
              />
            </div>
            <Text
              id="srs-lineup"
              label="משתתפים (מופרדים בפסיקים)"
              value={draft.fields.lineup}
              max={300}
              onChange={(lineup) => {
                change({ lineup });
              }}
            />
            <Text
              id="srs-note"
              label="הערה"
              value={draft.fields.note}
              max={300}
              onChange={(note) => {
                change({ note });
              }}
            />
          </fieldset>

          {draft.id !== null && (
            <div className="grid gap-1.5 rounded-2xl border border-border p-3">
              <Label htmlFor="srs-apply">מה לעשות עם המפגשים שכבר קיימים בפרויקט</Label>
              <select
                id="srs-apply"
                value={applyTo}
                onChange={(event) => {
                  const value = event.target.value;
                  if (value === "none" || value === "future" || value === "all") {
                    setApplyTo(value);
                  }
                }}
                className="h-11 rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="none">
                  לא לשנות אותם (רק מפגשים חדשים ייווצרו עם הפרטים החדשים)
                </option>
                <option value="future">לעדכן גם את המפגשים הקרובים שעוד לא היו</option>
                <option value="all">לעדכן את כל המפגשים, גם אלה שכבר היו</option>
              </select>
              <p className="text-xs text-muted-foreground">
                מתעדכנים רק הפרטים הכלליים: כותרת משנה, תיאור, נוסח השעה, מקום, עיר, כתובת, מחיר,
                משתתפים והערה. הכותרת, התאריך והשעה של כל מפגש נשארים. הצבע והסמל של הפרויקט משתנים
                תמיד בכל המפגשים. פרטים שערכתם ידנית במפגש מסוים יוחלפו.
              </p>
            </div>
          )}

          {error.length > 0 && (
            <p
              role="alert"
              className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive"
            >
              {error}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                void save();
              }}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-6 font-semibold text-primary-foreground disabled:opacity-60"
            >
              <Save className="size-4" />
              {busy ? "שומר…" : "שמירת הפרויקט"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
