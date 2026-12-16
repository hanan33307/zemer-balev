import { BookOpen, CircleHelp, Heart, Images, Info, Palette, Pin, Video } from "lucide-react";
import type { ReactElement } from "react";

import type { AdminTab, Waiting } from "@/components/site/admin-nav";

const SECTIONS: Array<{ id: AdminTab; label: string; icon: typeof Info }> = [
  { id: "about", label: "אודות", icon: Info },
  { id: "faq", label: "שאלות נפוצות", icon: CircleHelp },
  { id: "videos", label: "סרטונים", icon: Video },
  { id: "gallery", label: "תמונות", icon: Images },
  { id: "project", label: "הסבר על הפרויקט", icon: BookOpen },
  { id: "pinned", label: "הודעה מוצמדת", icon: Pin },
  { id: "testimonials", label: "פירגונים", icon: Heart },
  { id: "design", label: "עיצוב, טקסטים וסדר", icon: Palette },
];

// The parts of the public page that are edited under one menu entry.
export function SiteTabs({
  tab,
  waiting,
  onPick,
}: {
  tab: AdminTab;
  waiting: Waiting;
  onPick: (tab: AdminTab) => void;
}): ReactElement {
  return (
    <div className="mb-5">
      <h2 className="font-display text-xl font-bold">עריכת האתר</h2>
      <div className="mt-3 grid grid-cols-2 gap-2 rounded-3xl bg-secondary p-2 sm:grid-cols-3 xl:grid-cols-4">
        {SECTIONS.map((section) => {
          const Icon = section.icon;
          const count = waiting[section.id] ?? 0;
          return (
            <button
              key={section.id}
              type="button"
              aria-pressed={tab === section.id}
              onClick={() => {
                onPick(section.id);
              }}
              className={`flex min-h-12 items-center justify-center gap-2 rounded-2xl px-3 text-sm font-semibold transition-colors ${
                tab === section.id ? "bg-primary text-primary-foreground" : "bg-card"
              }`}
            >
              <Icon className="size-4 shrink-0" />
              {section.label}
              {count > 0 && (
                <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-destructive px-1.5 text-xs font-bold text-white">
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
