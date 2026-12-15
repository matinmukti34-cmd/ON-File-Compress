"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { cn } from "@/lib/utils";

const PRIMARY_LINKS = [
  { href: "/tools", label: "Tools" },
  { href: "/compress", label: "Compress" },
  { href: "/convert", label: "Convert" },
  { href: "/resize", label: "Resize" },
  { href: "/dashboard", label: "Workspace" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-[var(--z-sticky)] bg-[var(--nav-bg)] border-b border-[var(--nav-border)]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center min-h-[44px] rounded-[var(--radius-sm)]"
          aria-label="ON File Compress home"
        >
          <BrandLogo size="md" />
        </Link>

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
          {PRIMARY_LINKS.map((item) => {
            const active =
              pathname === item.href ||
              (item.href === "/dashboard" &&
                (pathname.startsWith("/dashboard") ||
                  pathname.startsWith("/history") ||
                  pathname.startsWith("/settings")));
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "min-h-[44px] px-3 inline-flex items-center rounded-[var(--radius-sm)] text-sm font-medium transition-colors duration-[var(--duration-fast)]",
                  active
                    ? "bg-[var(--color-surface-2)] text-[var(--color-text-primary)] font-semibold"
                    : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-2)]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <ThemeToggle compact />
          <Link
            href="/login"
            className="min-h-[44px] px-4 inline-flex items-center justify-center rounded-[var(--radius-md)] text-sm font-medium bg-[var(--color-surface-2)] text-[var(--color-text-primary)] border border-[var(--color-border-strong)] hover:bg-[var(--color-surface-3)] transition-colors duration-[var(--duration-fast)]"
          >
            Sign in
          </Link>
        </div>

        <div className="flex lg:hidden items-center gap-2">
          <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
            <Dialog.Trigger asChild>
              <button
                type="button"
                aria-label="Open navigation menu"
                aria-expanded={mobileOpen}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-surface-2)] border border-[var(--color-border-strong)] text-[var(--color-text-primary)]"
              >
                <Menu className="w-5 h-5" aria-hidden="true" />
              </button>
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-[var(--z-modal)] bg-black/60" />
              <Dialog.Content className="fixed top-0 right-0 bottom-0 z-[var(--z-modal)] w-full max-w-xs bg-[var(--color-surface-1)] border-l border-[var(--color-border)] p-5 flex flex-col gap-6 focus:outline-none">
                <div className="flex items-center justify-between">
                  <Dialog.Title className="text-base font-bold text-[var(--color-text-primary)]">
                    Navigation
                  </Dialog.Title>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="Close navigation menu"
                      className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-surface-2)] text-[var(--color-text-primary)]"
                    >
                      <X className="w-5 h-5" aria-hidden="true" />
                    </button>
                  </Dialog.Close>
                </div>

                <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
                  {[
                    { href: "/tools", label: "All tools" },
                    { href: "/compress", label: "Compress" },
                    { href: "/convert", label: "Convert" },
                    { href: "/resize", label: "Resize" },
                    { href: "/enhance", label: "Enhance" },
                    { href: "/remove-background", label: "Remove background" },
                    { href: "/dashboard", label: "Workspace" },
                    { href: "/history", label: "History" },
                    { href: "/settings/preferences", label: "Settings" },
                  ].map((item) => {
                    const active = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "min-h-[44px] px-3 inline-flex items-center rounded-[var(--radius-md)] text-base font-medium",
                          active
                            ? "bg-[var(--color-surface-2)] text-[var(--color-text-primary)] border border-[var(--color-border-strong)]"
                            : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-2)]"
                        )}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                </nav>

                <div className="mt-auto space-y-4 pt-4 border-t border-[var(--color-border)]">
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-[var(--color-text-secondary)]">Theme</p>
                    <ThemeToggle />
                  </div>
                  <div className="flex gap-2">
                    <Link
                      href="/login"
                      className="flex-1 min-h-[44px] inline-flex items-center justify-center rounded-[var(--radius-md)] bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-sm font-semibold"
                    >
                      Sign in
                    </Link>
                    <Link
                      href="/signup"
                      className="flex-1 min-h-[44px] inline-flex items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-surface-2)] border border-[var(--color-border-strong)] text-[var(--color-text-primary)] text-sm font-medium"
                    >
                      Create account
                    </Link>
                  </div>
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
    </header>
  );
}
