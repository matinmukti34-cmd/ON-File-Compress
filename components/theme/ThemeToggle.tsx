"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme, type ThemePreference } from "./ThemeProvider";
import { cn } from "@/lib/utils";

const OPTIONS: { value: ThemePreference; label: string; icon: typeof Moon }[] = [
  { value: "dark", label: "Dark", icon: Moon },
  { value: "light", label: "Light", icon: Sun },
  { value: "system", label: "System", icon: Monitor },
];

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { theme, setTheme } = useTheme();

  return (
    <div
      role="group"
      aria-label="Color theme"
      className="inline-flex items-center rounded-[var(--radius-md)] bg-[var(--color-surface-2)] border border-[var(--color-border)] p-1 gap-1"
    >
      {OPTIONS.map(({ value, label, icon: Icon }) => {
        const active = theme === value;
        return (
          <button
            key={value}
            type="button"
            onClick={() => setTheme(value)}
            aria-pressed={active}
            aria-label={`${label} theme`}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-sm)] text-xs font-medium transition-colors duration-[var(--duration-fast)]",
              compact ? "min-h-[36px] min-w-[36px] px-2" : "min-h-[36px] px-2.5",
              active
                ? "bg-[var(--color-surface-1)] text-[var(--color-text-primary)] border border-[var(--color-border-strong)]"
                : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] border border-transparent"
            )}
          >
            <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
            {!compact && <span>{label}</span>}
          </button>
        );
      })}
    </div>
  );
}
