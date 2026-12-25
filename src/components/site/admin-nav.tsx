import {
  BookOpen,
  CalendarDays,
  CircleHelp,
  Heart,
  Images,
  Info,
  LayoutDashboard,
  Mail,
  Menu,
  Music,
  Palette,
  PanelsTopLeft,
  Pin,
  UserPlus,
  Users,
  Video,
  X,
} from "lucide-react";
import { useState } from "react";
import type { ReactElement } from "react";

export type AdminTab =
  | "home"
  | "events"
  | "videos"
  | "gallery"
  | "project"
  | "pinned"
  | "community"
  | "about"
  | "faq"
  | "messages"
  | "songs"
  | "testimonials"
  | "subscribers"
  | "design";

export type Waiting = Readonly<Partial<Record<AdminTab, number>>>;

interface Item {
  id: AdminTab;
  covers?: ReadonlyArray<AdminTab>;
  label: string;
  icon: typeof Mail;
}

// The parts of the public page that share the "edit the site" entry.
export const SITE_SECTIONS: ReadonlyArray<Item> = [
  { id: "project", label: "הסבר על הפרויקט", icon: BookOpen },
  { id: "pinned", label: "הודעה מוצמדת", icon: Pin },
  { id: "community", label: "חבר מביא חבר", icon: UserPlus },
  { id: "about", label: "אודות", icon: Info },
  { id: "faq", label: "שאלות נפוצות", icon: CircleHelp },
  { id: "videos", label: "סרטונים", icon: Video },
  { id: "gallery", label: "תמונות", icon: Images },
  { id: "testimonials", label: "פירגונים", icon: Heart },
  { id: "design", label: "עיצוב, טקסטים וסדר", icon: Palette },
];

export const SITE_TABS: ReadonlyArray<AdminTab> = SITE_SECTIONS.map((section) => section.id);

interface Group {
  title: string;
  items: ReadonlyArray<Item>;
}

const HOME: Item = { id: "home", label: "סקירה כללית", icon: LayoutDashboard };

const EVENTS: Item = { id: "events", label: "אירועים ופרויקטים", icon: CalendarDays };

const PUBLIC: Group = {
  title: "מהציבור",
  items: [
    { id: "messages", label: "הודעות", icon: Mail },
    { id: "songs", label: "בקשות שירים", icon: Music },
    { id: "subscribers", label: "נרשמים", icon: Users },
  ],
};

const GROUPS: Array<Group> = [
  {
    title: "תוכן האתר",
    items: [EVENTS, { id: "project", label: "עריכת האתר", icon: PanelsTopLeft, covers: SITE_TABS }],
  },
  PUBLIC,
];

// On a phone there is one menu with everything in it, so no second row of tabs is needed.
const PHONE_GROUPS: Array<Group> = [
  { title: "ראשי", items: [HOME, EVENTS] },
  { title: "עריכת האתר", items: SITE_SECTIONS },
  PUBLIC,
];

function NavButton({
  item,
  active,
  waiting,
  onPick,
}: {
  item: Item;
  active: boolean;
  waiting: number;
  onPick: (tab: AdminTab) => void;
}): ReactElement {
  const Icon = item.icon;
  return (
    <button
      type="button"
      aria-current={active ? "page" : undefined}
      onClick={() => {
        onPick(item.id);
      }}
      className={`flex min-h-12 w-full items-center gap-2 rounded-2xl border px-3 py-2 text-right text-sm font-semibold transition-colors ${
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-card hover:border-neon/60"
      }`}
    >
      <Icon className="size-4 shrink-0" />
      <span className="min-w-0 flex-1">{item.label}</span>
      {waiting > 0 && (
        <span
          aria-label={`${String(waiting)} מחכים לטיפול`}
          className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-destructive px-1.5 text-xs font-bold text-white"
        >
          {waiting}
        </span>
      )}
    </button>
  );
}

// The menu on a phone: one bar that names the open screen and stays at the top, and opens the list.
export function AdminMenu({
  tab,
  waiting,
  onPick,
}: {
  tab: AdminTab;
  waiting: Waiting;
  onPick: (tab: AdminTab) => void;
}): ReactElement {
  const [open, setOpen] = useState(false);
  const items = PHONE_GROUPS.flatMap((group) => [...group.items]);
  const current = items.find((item) => item.id === tab) ?? HOME;
  const total = items.reduce((sum, item) => sum + (waiting[item.id] ?? 0), 0);
  const Icon = current.icon;
  return (
    <nav
      aria-label="תפריט ניהול"
      className="sticky top-2 z-30 mt-4 rounded-2xl border border-border bg-card shadow-md md:hidden"
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => {
          setOpen(!open);
        }}
        className="flex min-h-13 w-full items-center gap-2 px-4 text-right"
      >
        <Icon className="size-5 shrink-0 text-primary" />
        <span className="min-w-0 flex-1 truncate font-bold">{current.label}</span>
        {total > 0 && !open && (
          <span
            aria-label={`${String(total)} מחכים לטיפול`}
            className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-destructive px-1.5 text-xs font-bold text-white"
          >
            {total}
          </span>
        )}
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-secondary px-3 py-1.5 text-sm font-semibold">
          {open ? <X className="size-4" /> : <Menu className="size-4" />}
          {open ? "סגירה" : "תפריט"}
        </span>
      </button>
      {open && (
        <div className="grid max-h-[75vh] gap-3 overflow-y-auto border-t border-border p-3">
          {PHONE_GROUPS.map((group) => (
            <div key={group.title}>
              <p className="px-1 text-xs font-bold text-muted-foreground">{group.title}</p>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                {group.items.map((item) => (
                  <NavButton
                    key={item.id}
                    item={item}
                    active={item.id === tab}
                    waiting={waiting[item.id] ?? 0}
                    onPick={(next) => {
                      setOpen(false);
                      onPick(next);
                    }}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </nav>
  );
}

export function AdminNav({
  tab,
  waiting,
  onPick,
}: {
  tab: AdminTab;
  waiting: Waiting;
  onPick: (tab: AdminTab) => void;
}): ReactElement {
  return (
    <nav aria-label="תפריט ניהול" className="hidden content-start gap-4 md:sticky md:top-4 md:grid">
      <NavButton item={HOME} active={tab === "home"} waiting={0} onPick={onPick} />
      <div className="grid gap-4">
        {GROUPS.map((group) => (
          <div key={group.title} className="grid content-start gap-2">
            <p className="px-1 text-xs font-bold tracking-wide text-muted-foreground">
              {group.title}
            </p>
            {group.items.map((item) => (
              <NavButton
                key={item.id}
                item={item}
                active={(item.covers ?? [item.id]).includes(tab)}
                waiting={(item.covers ?? [item.id]).reduce(
                  (sum, id) => sum + (waiting[id] ?? 0),
                  0,
                )}
                onPick={onPick}
              />
            ))}
          </div>
        ))}
      </div>
    </nav>
  );
}
