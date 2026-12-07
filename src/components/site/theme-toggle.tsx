import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import type { ReactElement } from "react";

import { Button } from "@/components/ui/button";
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
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-neon/60 hover:bg-primary/10 hover:text-primary"
    >
      {isDark ? <Sun className="size-4.5" /> : <Moon className="size-4.5" />}
    </Button>
  );
}
