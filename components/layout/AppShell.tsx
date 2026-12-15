"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  LayoutGrid,
  Settings,
  Wrench,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutGrid },
  { href: "/tools", label: "Tools", icon: Wrench },
  { href: "/history", label: "History", icon: Clock },
  { href: "/settings/preferences", label: "Settings", icon: Settings, matchPrefix: "/settings" },
];

export function AppShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8">
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <aside
          aria-label="Workspace navigation"
          className={cn(
            "w-full lg:shrink-0 rounded-[var(--radius-lg)] bg-[var(--color-surface-1)] border border-[var(--color-border)] p-3 transition-[width] duration-[var(--duration-normal)]",
            collapsed ? "lg:w-[76px]" : "lg:w-60"
          )}
        >
          <div className="hidden lg:flex items-center justify-between px-2 pb-2 mb-2 border-b border-[var(--color-border)]">
            {!collapsed && (
              <span className="text-xs font-semibold text-[var(--color-text-secondary)]">
                Workspace
              </span>
            )}
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-expanded={!collapsed}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-2)]"
            >
              {collapsed ? (
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              ) : (
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>

          <nav className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-1 gap-1.5">
            {NAV_ITEMS.map(({ href, label, icon: Icon, matchPrefix }) => {
              const active = matchPrefix
                ? pathname.startsWith(matchPrefix)
                : pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  aria-label={collapsed ? label : undefined}
                  className={cn(
                    "min-h-[44px] px-3 rounded-[var(--radius-md)] flex items-center gap-2.5 text-sm font-medium border transition-colors duration-[var(--duration-fast)]",
                    collapsed && "lg:justify-center lg:px-0",
                    active
                      ? "bg-[var(--color-surface-2)] text-[var(--color-text-primary)] border-[var(--color-brand)] font-semibold"
                      : "border-transparent text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-2)]"
                  )}
                >
                  <Icon
                    className={cn(
                      "w-4 h-4 shrink-0",
                      active ? "text-[var(--color-brand-text)]" : "text-current"
                    )}
                    aria-hidden="true"
                  />
                  <span className={cn(collapsed && "lg:sr-only")}>{label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <div className="w-full min-w-0 flex-1 space-y-6">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-bold">{title}</h1>
            <p className="text-sm sm:text-base text-[var(--color-text-secondary)]">{description}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
