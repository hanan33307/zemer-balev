import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import type { ReactElement } from "react";

import { applyTheme, readTheme } from "@/lib/theme";
import type { Theme } from "@/lib/theme";

export function ThemeToggle(): ReactElement {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    setTheme(readTheme());
  }, []);

  function toggle(): void {
    const next: Theme = theme === "dark" ? "light" : "dark";
    applyTheme(next);
    setTheme(next);
  }

  const isDark = theme === "dark";
  const label = isDark ? "מעבר למצב בהיר" : "מעבר למצב כהה";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-gold/60 hover:text-primary"
    >
      {isDark ? <Sun className="size-4.5" /> : <Moon className="size-4.5" />}
    </button>
  );
}
