"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const next = resolvedTheme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={`Switch to ${next} theme`}
      className="inline-flex size-9 items-center justify-center rounded-md border border-border text-header-foreground hover:bg-surface-muted"
    >
      <Sun className="hidden size-4 [[data-theme=dark]_&]:block" />
      <Moon className="size-4 [[data-theme=dark]_&]:hidden" />
    </button>
  );
}
