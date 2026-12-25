import { useRouter } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, Plus, RotateCcw, Save, Trash2, Upload } from "lucide-react";
import { useState } from "react";
import type { ReactElement, ReactNode } from "react";

import { DesignContext, useDesign } from "@/components/site/design-context";
import { HomePage } from "@/components/site/home-page";
import { EmailPreview } from "@/components/site/admin-previews";
import { PreviewButton } from "@/components/site/preview-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveDesign } from "@/lib/api";
import type { AdminData, PublicData } from "@/lib/api";
import {
  DEFAULT_DESIGN,
  designSchema,
  forMeetings,
  SECTIONS,
  SHOW_OPTIONS,
  TEXT_DEFAULTS,
  TEXT_GROUPS,
} from "@/lib/design";
import type { Design, SiteLink, TextField } from "@/lib/design";
import { NO_COMMUNITY } from "@/lib/community";
import { shownQuestions } from "@/lib/faq";
import { shownPinned } from "@/lib/pinned";
import { shownProject } from "@/lib/project";
import { imageToDataUrl } from "@/lib/image-file";

const SMALL =
  "inline-flex h-10 items-center gap-1.5 rounded-xl border border-border px-3 text-sm disabled:opacity-40";

function moved<T>(list: Array<T>, from: number, step: -1 | 1): Array<T> {
  const copy = [...list];
  const [item] = copy.splice(from, 1);
  if (item !== undefined) {
    copy.splice(from + step, 0, item);
  }
  return copy;
}

function Block({ title, children }: { title: string; children: ReactNode }): ReactElement {
  return (
    <details className="rounded-3xl border border-border bg-card p-5">
      <summary className="cursor-pointer font-display text-lg font-bold">{title}</summary>
      <div className="mt-4 grid gap-4">{children}</div>
    </details>
  );
}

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
    <label className="flex min-h-10 items-center gap-2 text-sm">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => {
          onChange(e.target.checked);
        }}
        className="size-5"
      />
      {label}
    </label>
  );
}

function Arrows({
  index,
  count,
  onMove,
}: {
  index: number;
  count: number;
  onMove: (step: -1 | 1) => void;
}): ReactElement {
  return (
    <>
      <button
        type="button"
        disabled={index === 0}
        onClick={() => {
          onMove(-1);
        }}
        className={SMALL}
      >
        <ArrowUp className="size-4" />
        למעלה
      </button>
      <button
        type="button"
        disabled={index === count - 1}
        onClick={() => {
          onMove(1);
        }}
        className={SMALL}
      >
        <ArrowDown className="size-4" />
        למטה
      </button>
    </>
  );
}

function LinkFields({
  link,
  onChange,
}: {
  link: SiteLink;
  onChange: (link: SiteLink) => void;
}): ReactElement {
  const known = SECTIONS.some((section) => section.anchor === link.target);
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <div className="grid gap-1.5">
        <Label>הטקסט על הכפתור</Label>
        <Input
          value={link.label}
          maxLength={60}
          onChange={(e) => {
            onChange({ ...link, label: e.target.value });
          }}
          className="h-11 bg-background"
        />
      </div>
      <div className="grid gap-1.5">
        <Label>לאן הוא מוביל</Label>
        <select
          value={known ? link.target : "other"}
          onChange={(e) => {
            onChange({ ...link, target: e.target.value === "other" ? "https://" : e.target.value });
          }}
          className="h-11 rounded-md border border-input bg-background px-3 text-sm"
        >
          {SECTIONS.map((section) => (
            <option key={section.id} value={section.anchor}>
              {section.label}
            </option>
          ))}
          <option value="other">כתובת אחרת</option>
        </select>
      </div>
      {!known && (
        <div className="grid gap-1.5">
          <Label>הכתובת</Label>
          <Input
            dir="ltr"
            value={link.target}
            maxLength={300}
            onChange={(e) => {
              onChange({ ...link, target: e.target.value });
            }}
            className="h-11 bg-background"
          />
        </div>
      )}
    </div>
  );
}

function LinkList({
  links,
  max,
  onChange,
}: {
  links: Array<SiteLink>;
  max: number;
  onChange: (links: Array<SiteLink>) => void;
}): ReactElement {
  return (
    <div className="grid gap-3">
      {links.map((link, index) => (
        <div key={link.id} className="grid gap-3 rounded-2xl border border-border p-3">
          <LinkFields
            link={link}
            onChange={(next) => {
              onChange(links.map((other) => (other.id === link.id ? next : other)));
            }}
          />
          <div className="flex flex-wrap items-center gap-2">
            <Check
              label="מוצג"
              checked={!link.hidden}
              onChange={(checked) => {
                onChange(
                  links.map((other) =>
                    other.id === link.id ? Object.assign({}, other, { hidden: !checked }) : other,
                  ),
                );
              }}
            />
            <Arrows
              index={index}
              count={links.length}
              onMove={(step) => {
                onChange(moved(links, index, step));
              }}
            />
            <button
              type="button"
              onClick={() => {
                onChange(links.filter((other) => other.id !== link.id));
              }}
              className={`${SMALL} text-destructive`}
            >
              <Trash2 className="size-4" />
              מחיקה
            </button>
          </div>
        </div>
      ))}
      {links.length < max && (
        <button
          type="button"
          onClick={() => {
            onChange([
              ...links,
              {
                id: `link-${String(Date.now())}`,
                label: "כפתור חדש",
                target: "#contact",
                hidden: false,
              },
            ]);
          }}
          className={`${SMALL} justify-center border-dashed`}
        >
          <Plus className="size-4" />
          הוספת כפתור
        </button>
      )}
    </div>
  );
}

function LogoField({
  label,
  value,
  original,
  onChange,
  onError,
}: {
  label: string;
  value: string;
  original: string;
  onChange: (value: string) => void;
  onError: (message: string) => void;
}): ReactElement {
  return (
    <div className="grid gap-2 rounded-2xl border border-border p-3">
      <p className="font-semibold">{label}</p>
      <img
        src={value === "" ? original : value}
        alt=""
        className="h-28 w-auto max-w-full justify-self-start rounded-xl bg-ink object-contain p-2"
      />
      <div className="flex flex-wrap gap-2">
        <label className={`${SMALL} cursor-pointer`}>
          <Upload className="size-4" />
          בחירת תמונה
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="sr-only"
            onChange={(e) => {
              const input = e.currentTarget;
              const file = input.files?.[0];
              if (file === undefined) {
                return;
              }
              void imageToDataUrl(file).then(
                (url) => {
                  input.value = "";
                  onChange(url);
                  return null;
                },
                () => {
                  input.value = "";
                  onError("לא הצלחנו לקרוא את התמונה. נסו קובץ PNG או JPG אחר.");
                  return null;
                },
              );
            }}
          />
        </label>
        {value !== "" && (
          <button
            type="button"
            onClick={() => {
              onChange("");
            }}
            className={SMALL}
          >
            <RotateCcw className="size-4" />
            החזרת הלוגו המקורי
          </button>
        )}
      </div>
    </div>
  );
}

function TextInput({
  field,
  value,
  onChange,
}: {
  field: TextField;
  value: string;
  onChange: (value: string) => void;
}): ReactElement {
  const id = `design-${field.key}`;
  const original = TEXT_DEFAULTS[field.key];
  const long = field.kind === "lines" || field.kind === "long" || original.length > 60;
  return (
    <div className="grid gap-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label htmlFor={id}>
          {field.label}
          {field.kind === "optional" && (
            <span className="text-muted-foreground"> (ריק = לא מוצג)</span>
          )}
        </Label>
        {value !== original && (
          <button
            type="button"
            onClick={() => {
              onChange(original);
            }}
            className="text-xs text-primary underline"
          >
            החזרה למקור
          </button>
        )}
      </div>
      {field.kind === "color" ? (
        <input
          id={id}
          type="color"
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
          }}
          className="h-11 w-24 rounded-md border border-input bg-background p-1"
        />
      ) : long ? (
        <Textarea
          id={id}
          value={value}
          maxLength={3000}
          rows={field.kind === "lines" ? 6 : 3}
          onChange={(e) => {
            onChange(e.target.value);
          }}
          className="bg-background"
        />
      ) : (
        <Input
          id={id}
          value={value}
          maxLength={200}
          onChange={(e) => {
            onChange(e.target.value);
          }}
          className="h-11 bg-background"
        />
      )}
    </div>
  );
}

// What the public page would be fed, built from what the admin area already holds.
function publicData(data: AdminData): PublicData {
  return {
    about: data.about,
    faq: shownQuestions(data.faq),
    events: data.events.filter((row) => row.published),
    videos: data.videos.filter((row) => row.published),
    shorts: data.shorts,
    testimonials: data.testimonials.filter((row) => row.approved),
    photos: data.photos.filter((photo) => !photo.hidden),
    pinned: shownPinned(data.pinned, new Date()),
    project: shownProject(data.project),
    community: NO_COMMUNITY,
    ready: data.ready,
  };
}

export function DesignPanel({ data }: { data: AdminData }): ReactElement {
  const saved = useDesign();
  const router = useRouter();
  const [draft, setDraft] = useState<Design>(saved);
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function change(part: Partial<Design>): void {
    setDraft((prev) => Object.assign({}, prev, part));
    setMessage("");
    setError("");
  }

  async function save(): Promise<void> {
    setError("");
    setMessage("");
    const parsed = designSchema.safeParse(draft);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "נא לבדוק את הפרטים");
      return;
    }
    setBusy(true);
    const result = await saveDesign({ data: parsed.data });
    if (result.ok) {
      await router.invalidate();
      setMessage("נשמר. השינוי כבר מופיע באתר (אחרי רענון העמוד).");
    } else {
      setError(result.error);
    }
    setBusy(false);
  }

  const wanted = search.trim();
  const groups = TEXT_GROUPS.map((group) => ({
    title: group.title,
    fields: group.fields.filter(
      (field) =>
        wanted === "" || field.label.includes(wanted) || draft.texts[field.key].includes(wanted),
    ),
  })).filter((group) => group.fields.length > 0);

  return (
    <div className="grid gap-4">
      <p className="text-sm text-muted-foreground">
        פותחים נושא, משנים, בודקים בתצוגה מקדימה ולוחצים "שמירה". שום דבר לא משתנה באתר לפני השמירה.
      </p>

      <Block title="התאמה מהירה לפרויקט מפגשים קבועים">
        <p className="text-sm text-muted-foreground">
          מסדר את דף הבית סביב המפגש: ההסבר על הפרויקט ראשון, אחריו המפגש הקרוב ורצף המפגשים, ומסתיר
          בקשות שירים ופירגונים. משנה גם את התפריט ואת נוסח הכפתורים ("הביאו חבר", "עדכנו אותי"). זה
          רק ממלא את הטופס למטה: אפשר לבדוק בתצוגה מקדימה, לתקן מה שרוצים, ושום דבר לא משתנה באתר
          לפני "שמירה".
        </p>
        <button
          type="button"
          onClick={() => {
            setDraft((prev) => forMeetings(prev));
            setMessage("הוחלה התאמה לפרויקט מפגשים. בדקו למטה ולחצו שמירה.");
            setError("");
          }}
          className="inline-flex h-11 items-center justify-self-start rounded-xl border border-primary px-5 font-semibold text-primary"
        >
          התאמה לפרויקט מפגשים קבועים
        </button>
      </Block>

      <Block title="לוגו">
        <div className="grid gap-3 sm:grid-cols-2">
          <LogoField
            label="הלוגו שבראש האתר (וגם בתמונת השיתוף)"
            value={draft.logo}
            original="/brand-partial.png"
            onChange={(logo) => {
              change({ logo });
            }}
            onError={setError}
          />
          <LogoField
            label="הלוגו הגדול שבתחתית"
            value={draft.badge}
            original="/brand-badge.png"
            onChange={(badge) => {
              change({ badge });
            }}
            onError={setError}
          />
        </div>
      </Block>

      <Block title="סדר האזורים בדף הבית">
        {draft.sections.map((item, index) => (
          <div
            key={item.id}
            className="flex flex-wrap items-center gap-2 rounded-2xl border border-border p-3"
          >
            <p className="min-w-40 flex-1 font-semibold">
              {`${String(index + 1)}. ${SECTIONS.find((section) => section.id === item.id)?.label ?? ""}`}
            </p>
            <Check
              label="מוצג"
              checked={!item.hidden}
              onChange={(checked) => {
                change({
                  sections: draft.sections.map((other) =>
                    other.id === item.id ? { id: other.id, hidden: !checked } : other,
                  ),
                });
              }}
            />
            <Arrows
              index={index}
              count={draft.sections.length}
              onMove={(step) => {
                change({ sections: moved(draft.sections, index, step) });
              }}
            />
          </div>
        ))}
      </Block>

      <Block title="תפריט וכפתורים">
        <h3 className="font-bold">הקישורים בתפריט העליון</h3>
        <LinkList
          links={draft.nav}
          max={10}
          onChange={(nav) => {
            change({ nav });
          }}
        />
        <h3 className="font-bold">הכפתור הבולט בראש האתר</h3>
        <div className="grid gap-3 rounded-2xl border border-border p-3">
          <LinkFields
            link={draft.headerButton}
            onChange={(headerButton) => {
              change({ headerButton });
            }}
          />
          <Check
            label="מוצג"
            checked={!draft.headerButton.hidden}
            onChange={(checked) => {
              change({
                headerButton: Object.assign({}, draft.headerButton, { hidden: !checked }),
              });
            }}
          />
        </div>
        <h3 className="font-bold">הכפתורים בתחתית האתר</h3>
        <LinkList
          links={draft.footer}
          max={6}
          onChange={(footer) => {
            change({ footer });
          }}
        />
        <h3 className="font-bold">מה להציג</h3>
        <div className="grid gap-1 sm:grid-cols-2">
          {SHOW_OPTIONS.map((option) => (
            <Check
              key={option.key}
              label={option.label}
              checked={draft.show[option.key]}
              onChange={(checked) => {
                const show = Object.assign({}, draft.show);
                show[option.key] = checked;
                change({ show });
              }}
            />
          ))}
        </div>
      </Block>

      <Block title="כל הטקסטים באתר">
        <Input
          value={search}
          placeholder="חיפוש טקסט, למשל: צור קשר"
          aria-label="חיפוש טקסט"
          onChange={(e) => {
            setSearch(e.target.value);
          }}
          className="h-11 bg-background"
        />
        {groups.length === 0 && <p className="text-sm">לא נמצא טקסט כזה.</p>}
        {groups.map((group) => (
          <details
            key={group.title}
            open={wanted === "" ? undefined : true}
            className="rounded-2xl border border-border p-3"
          >
            <summary className="cursor-pointer font-semibold">{group.title}</summary>
            <div className="mt-3 grid gap-4">
              {group.fields.map((field) => (
                <TextInput
                  key={field.key}
                  field={field}
                  value={draft.texts[field.key]}
                  onChange={(value) => {
                    const texts = Object.assign({}, draft.texts);
                    texts[field.key] = value;
                    change({ texts });
                  }}
                />
              ))}
            </div>
          </details>
        ))}
      </Block>

      <div className="flex flex-wrap gap-2">
        <PreviewButton title="כך ייראה המייל לנרשמים" label="תצוגה מקדימה של המייל">
          <DesignContext value={draft}>
            <EmailPreview
              subject="ערב שירה בחנוכה"
              body={"שלום וברכה,\nנשמח לראותכם בערב הקרוב."}
              withRsvp
            />
          </DesignContext>
        </PreviewButton>
        <button
          type="button"
          onClick={() => {
            change(saved);
          }}
          className="h-11 rounded-xl border border-border bg-card px-4 text-sm font-medium"
        >
          ביטול השינויים
        </button>
        <button
          type="button"
          onClick={() => {
            change(DEFAULT_DESIGN);
            setMessage('העיצוב המקורי מוכן. לחצו "שמירה" כדי להחזיר אותו לאתר.');
          }}
          className="h-11 rounded-xl border border-border bg-card px-4 text-sm font-medium"
        >
          החזרת הכול למקור
        </button>
      </div>

      {/* The space on the left is for the accessibility button. */}
      <div className="sticky bottom-0 z-10 grid gap-2 rounded-3xl border border-border bg-card p-3 pl-[4.5rem]">
        {error.length > 0 && (
          <p
            role="alert"
            className="rounded-xl bg-destructive/10 px-4 py-2 text-sm text-destructive"
          >
            {error}
          </p>
        )}
        {message.length > 0 && (
          <p role="status" className="rounded-xl bg-primary/10 px-4 py-2 text-sm text-primary">
            {message}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              void save();
            }}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-3 font-semibold text-primary-foreground disabled:opacity-60 sm:px-6"
          >
            <Save className="size-4" />
            {busy ? "שומר…" : "שמירה"}
          </button>
          <PreviewButton
            title="תצוגה מקדימה של דף הבית"
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-neon/60 px-3 text-sm font-medium text-primary sm:px-5 sm:text-base"
          >
            <DesignContext value={draft}>
              <div inert>
                <HomePage data={publicData(data)} preview />
              </div>
            </DesignContext>
          </PreviewButton>
        </div>
      </div>
    </div>
  );
}
