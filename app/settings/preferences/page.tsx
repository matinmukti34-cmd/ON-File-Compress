"use client";

import { AppShell } from "@/components/layout/AppShell";
import { SettingsNav } from "@/features/account/SettingsNav";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Surface } from "@/components/ui/Primitives";
import { useTheme } from "@/components/theme/ThemeProvider";

export default function PreferencesSettingsPage() {
  const { theme, resolvedTheme } = useTheme();

  return (
    <AppShell
      title="Preferences"
      description="Choose your appearance theme. Settings persist locally for guests and sync when signed in."
    >
      <SettingsNav />
      <Surface className="p-5 sm:p-6 space-y-5 max-w-xl">
        <div className="space-y-2">
          <h2 className="text-base font-bold">Color theme</h2>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Active selection: <span className="font-semibold capitalize">{theme}</span> (rendering{" "}
            <span className="capitalize">{resolvedTheme}</span> mode).
          </p>
          <ThemeToggle />
        </div>
      </Surface>
    </AppShell>
  );
}
