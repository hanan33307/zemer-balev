import { Plus, RotateCcw, Save, Trash2 } from "lucide-react";
import { useState } from "react";
import type { ReactElement, ReactNode } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { saveCommunity } from "@/lib/api";
import type { CommunityStats } from "@/lib/api";
import { communityInputSchema, MAX_OPTIONS, MIN_OPTIONS } from "@/lib/community";
import type { Community } from "@/lib/community";
import { newPhotoId } from "@/lib/gallery";

const BOX = "grid gap-4 rounded-3xl border border-border bg-card p-5";
const SMALL =
  "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-border px-3 text-sm font-medium disabled:opacity-40";

function Check({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}): ReactElement {
  return (
    <label className="flex min-h-11 items-center gap-2 font-semibold">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => {
          onChange(event.target.checked);
        }}
        className="size-5 shrink-0"
      />
      {label}
    </label>
  );
}

function NumberField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
}): ReactElement {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="number"
        inputMode="numeric"
        min={0}
        value={Number.isNaN(value) ? "" : value}
        onChange={(event) => {
          onChange(event.target.valueAsNumber);
        }}
        className="h-11 max-w-40 bg-background"
      />
    </div>
  );
}

function Box({
  title,
  hint,
  children,
}: {
  title: string;
  hint: string;
  children: ReactNode;
}): ReactElement {
  return (
    <section className={BOX}>
      <div>
        <h3 className="font-display text-lg font-bold">{title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{hint}</p>
      </div>
      {children}
    </section>
  );
}

function Now({ children }: { children: string }): ReactElement {
  return <p className="rounded-xl bg-secondary px-4 py-3 text-sm font-semibold">{children}</p>;
}

// There are always at least two lines to fill in for the tunes; empty ones are not saved.
function withLines(community: Community): Community {
  const options = [...community.vote.options];
  while (options.length < MIN_OPTIONS) {
    options.push({ id: newPhotoId(), label: "" });
  }
  return { ...community, vote: { ...community.vote, options } };
}

// Everything around "friend brings friend": coming, invitations, the meter and the vote.
export function CommunityPanel({
  saved,
  stats,
  subscribers,
  onSaved,
}: {
  saved: Community;
  stats: CommunityStats;
  subscribers: number;
  onSaved: () => void;
}): ReactElement {
  const [draft, setDraft] = useState<Community>(() => withLines(saved));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  function change(next: Partial<Community>): void {
    setDraft((before) => ({ ...before, ...next }));
    setMessage("");
    setError("");
  }

  const { coming, meter, vote } = draft;

  function changeMeter(next: Partial<Community["meter"]>): void {
    change({ meter: { ...meter, ...next } });
  }

  function changeVote(next: Partial<Community["vote"]>): void {
    change({ vote: { ...vote, ...next } });
  }

  function writeOption(id: string, label: string): void {
    changeVote({
      options: vote.options.map((option) => (option.id === id ? { ...option, label } : option)),
    });
  }

  const sameVote = vote.round === saved.vote.round;
  const votesTotal = saved.vote.options.reduce(
    (sum, option) => sum + (stats.votes[option.id] ?? 0),
    0,
  );
  const meterNow = meter.what === "subscribers" ? subscribers : stats.coming;

  async function save(): Promise<void> {
    setError("");
    setMessage("");
    const parsed = communityInputSchema.safeParse({
      ...draft,
      vote: {
        ...vote,
        round: vote.round.length === 0 ? newPhotoId() : vote.round,
        options: vote.options.filter((option) => option.label.trim().length > 0),
      },
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "נא לבדוק את הפרטים");
      return;
    }
    setBusy(true);
    const result = await saveCommunity({ data: parsed.data });
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setDraft(withLines(parsed.data));
    setMessage("נשמר. השינוי כבר מופיע באתר (אחרי רענון העמוד).");
    onSaved();
  }

  return (
    <div className="grid gap-4">
      <Box
        title='כפתור "אני מגיע"'
        hint="מופיע מתחת לאירוע הקרוב ובעמוד של כל אירוע. מי שלוחץ מקבל כרטיס למזכרת."
      >
        <Check
          label="הכפתור מוצג באתר"
          checked={coming.on}
          onChange={(on) => {
            change({ coming: { ...coming, on } });
          }}
        />
        <NumberField
          id="com-min"
          label="להציג את המונה כשיש לפחות (מגיעים)"
          value={coming.min}
          onChange={(min) => {
            change({ coming: { ...coming, min } });
          }}
        />
        <p className="text-sm text-muted-foreground">
          מתחת למספר הזה רואים רק את הכפתור, בלי מספר. אישורי הגעה מהמייל לא נספרים כאן.
        </p>
        <Now>
          {stats.nextTitle.length === 0
            ? "אין כרגע אירוע קרוב."
            : `עד עכשיו לחצו: ${String(stats.coming)} (${stats.nextTitle})`}
        </Now>
      </Box>

      <Box
        title="הזמנה אישית לחבר"
        hint="הגולש כותב מי מזמין ואת מי (אדם אחד או כמה), ומקבל קישור שנפתח כמעטפה עם ההזמנה."
      >
        <Check
          label="הכפתור מוצג באתר"
          checked={draft.invite.on}
          onChange={(on) => {
            change({ invite: { on } });
          }}
        />
      </Box>

      <Box
        title='מד "חבר מביא חבר"'
        hint="פס שמתמלא ככל שמצטרפים, עד ליעד שקבעת. את המיקום בדף משנים ב'עיצוב, טקסטים וסדר'."
      >
        <Check
          label="המד מוצג באתר"
          checked={meter.on}
          onChange={(on) => {
            changeMeter({ on });
          }}
        />
        <div className="grid gap-1.5">
          <Label htmlFor="meter-what">מה המד סופר</Label>
          <select
            id="meter-what"
            value={meter.what}
            onChange={(event) => {
              changeMeter({ what: event.target.value === "coming" ? "coming" : "subscribers" });
            }}
            className="h-11 max-w-sm rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="subscribers">נרשמים לעדכונים</option>
            <option value="coming">מי שלחץ &quot;אני מגיע&quot; לאירוע הקרוב</option>
          </select>
        </div>
        <div className="flex flex-wrap gap-4">
          <NumberField
            id="meter-goal"
            label="היעד"
            value={meter.goal}
            onChange={(goal) => {
              changeMeter({ goal });
            }}
          />
          <NumberField
            id="meter-min"
            label="להציג את המד כשיש לפחות"
            value={meter.min}
            onChange={(min) => {
              changeMeter({ min });
            }}
          />
        </div>
        <Now>
          {`כרגע: ${String(meterNow)}. ${
            meter.on
              ? meterNow >= meter.min
                ? "המד יוצג באתר."
                : "המד עוד לא יוצג, כי לא הגיעו למינימום."
              : "המד כבוי."
          }`}
        </Now>
      </Box>

      <Box
        title="הצבעה על הניגון הפותח"
        hint="עד שישה ניגונים. כל מכשיר מצביע פעם אחת, ואפשר לשנות בחירה."
      >
        <Check
          label="ההצבעה מוצגת באתר"
          checked={vote.on}
          onChange={(on) => {
            changeVote({ on });
          }}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <Label htmlFor="vote-from">להציג מתאריך (לא חובה)</Label>
            <Input
              id="vote-from"
              type="date"
              value={vote.from}
              onChange={(event) => {
                changeVote({ from: event.target.value });
              }}
              className="h-11 bg-background"
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="vote-until">עד תאריך, כולל (לא חובה)</Label>
            <Input
              id="vote-until"
              type="date"
              value={vote.until}
              onChange={(event) => {
                changeVote({ until: event.target.value });
              }}
              className="h-11 bg-background"
            />
          </div>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="vote-question">השאלה</Label>
          <Input
            id="vote-question"
            value={vote.question}
            maxLength={120}
            onChange={(event) => {
              changeVote({ question: event.target.value });
            }}
            className="h-11 bg-background"
          />
        </div>
        <div className="grid gap-2">
          <p className="text-sm font-medium">הניגונים</p>
          {vote.options.map((line, index) => (
            <div
              key={line.id}
              className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2"
            >
              <Input
                aria-label={`ניגון ${String(index + 1)}`}
                value={line.label}
                maxLength={80}
                placeholder={`ניגון ${String(index + 1)}`}
                onChange={(event) => {
                  writeOption(line.id, event.target.value);
                }}
                className="h-11 bg-background"
              />
              <span className="min-w-16 text-center text-sm font-semibold">
                {sameVote ? `${String(stats.votes[line.id] ?? 0)} קולות` : ""}
              </span>
              <button
                type="button"
                aria-label={`הסרת ניגון ${String(index + 1)}`}
                disabled={vote.options.length <= MIN_OPTIONS}
                onClick={() => {
                  changeVote({ options: vote.options.filter((option) => option.id !== line.id) });
                }}
                className={SMALL}
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
          <button
            type="button"
            disabled={vote.options.length >= MAX_OPTIONS}
            onClick={() => {
              changeVote({
                options: [...vote.options, { id: newPhotoId(), label: "" }],
              });
            }}
            className={`${SMALL} justify-self-start`}
          >
            <Plus className="size-4" />
            הוספת ניגון
          </button>
        </div>
        <Check
          label="הגולשים רואים את האחוזים"
          checked={vote.results}
          onChange={(results) => {
            changeVote({ results });
          }}
        />
        <p className="text-sm text-muted-foreground">
          בלי הסימון רק אתה רואה את התוצאות כאן, והן נשארות הפתעה למפגש.
        </p>
        <button
          type="button"
          disabled={saved.vote.round.length === 0 || !sameVote}
          onClick={() => {
            if (
              globalThis.confirm(
                `להתחיל הצבעה חדשה? ${String(votesTotal)} הקולות שנאספו יימחקו כשתלחץ "שמירה".`,
              )
            ) {
              changeVote({ round: newPhotoId() });
            }
          }}
          className={`${SMALL} justify-self-start`}
        >
          <RotateCcw className="size-4" />
          {sameVote ? "התחלת הצבעה חדשה (איפוס הקולות)" : "הקולות יאופסו בשמירה"}
        </button>
      </Box>

      {error.length > 0 && (
        <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}
      {message.length > 0 && (
        <p role="status" className="rounded-xl bg-primary/10 px-4 py-3 text-sm text-primary">
          {message}
        </p>
      )}
      <div className="sticky bottom-2 z-10 flex flex-wrap gap-2 rounded-2xl border border-border bg-card p-3 shadow-md">
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            void save();
          }}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-6 font-semibold text-primary-foreground disabled:opacity-60"
        >
          <Save className="size-4" />
          {busy ? "שומר…" : "שמירה"}
        </button>
        <button
          type="button"
          onClick={() => {
            setDraft(withLines(saved));
            setError("");
            setMessage("");
          }}
          className={SMALL}
        >
          ביטול השינויים
        </button>
      </div>
    </div>
  );
}
