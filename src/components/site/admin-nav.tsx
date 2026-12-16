import { CalendarDays, LayoutDashboard, Mail, Music, PanelsTopLeft, Users } from "lucide-react";
import type { ReactElement } from "react";

export type AdminTab =
  | "home"
  | "events"
  | "videos"
  | "gallery"
  | "project"
  | "pinned"
  | "about"
  | "faq"
  | "messages"
  | "songs"
  | "testimonials"
  | "subscribers"
  | "design";

export type Waiting = Readonly<Partial<Record<AdminTab, number>>>;

// The parts of the public page that share the "edit the site" entry.
export const SITE_TABS: ReadonlyArray<AdminTab> = [
  "about",
  "faq",
  "videos",
  "gallery",
  "project",
  "pinned",
  "testimonials",
  "design",
];

interface Item {
  id: AdminTab;
  covers?: ReadonlyArray<AdminTab>;
  label: string;
  icon: typeof Mail;
}

const HOME: Item = { id: "home", label: "סקירה כללית", icon: LayoutDashboard };

const GROUPS: Array<{ title: string; items: Array<Item> }> = [
  {
    title: "תוכן האתר",
    items: [
      { id: "events", label: "אירועים", icon: CalendarDays },
      { id: "about", label: "עריכת האתר", icon: PanelsTopLeft, covers: SITE_TABS },
    ],
  },
  {
    title: "מהציבור",
    items: [
      { id: "messages", label: "הודעות", icon: Mail },
      { id: "songs", label: "בקשות שירים", icon: Music },
      { id: "subscribers", label: "נרשמים", icon: Users },
    ],
  },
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
    <nav aria-label="תפריט ניהול" className="grid content-start gap-4 md:sticky md:top-4">
      <NavButton item={HOME} active={tab === "home"} waiting={0} onPick={onPick} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-1 md:gap-4">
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
