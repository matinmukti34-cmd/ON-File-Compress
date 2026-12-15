"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { SettingsNav } from "@/features/account/SettingsNav";
import { Button, StatusBanner, Surface } from "@/components/ui/Primitives";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default function AccountSettingsPage() {
  const router = useRouter();
  const configured = isSupabaseConfigured();
  const [email, setEmail] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }: { data: { user: { email?: string } | null } }) => {
      setEmail(data.user?.email ?? null);
    });
  }, []);

  const handleSignOut = async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    setEmail(null);
    setMessage("Signed out of this browser session.");
    router.refresh();
  };

  return (
    <AppShell
      title="Account management"
      description="Inspect authentication status and manage your active session."
    >
      <SettingsNav />
      <Surface className="p-5 sm:p-6 space-y-4 max-w-xl">
        {!configured ? (
          <StatusBanner tone="info" title="Supabase Auth not configured">
            <p>
              No authentication backend is configured in <code>.env.local</code>. Local browser
              tools remain fully usable as a guest.
            </p>
          </StatusBanner>
        ) : email ? (
          <div className="space-y-4">
            <p className="text-sm text-[var(--color-text-secondary)]">
              Signed in as <span className="font-semibold text-[var(--color-text-primary)]">{email}</span>.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/reset-password"
                className="min-h-[44px] px-4 inline-flex items-center rounded-[var(--radius-md)] bg-[var(--color-surface-2)] border border-[var(--color-border-strong)] text-sm font-medium"
              >
                Change password
              </Link>
              <Button variant="danger" onClick={handleSignOut}>
                Sign out
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-[var(--color-text-secondary)]">
              You are currently browsing as a guest.
            </p>
            <Link
              href="/login"
              className="min-h-[44px] px-4 inline-flex items-center rounded-[var(--radius-md)] bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-sm font-semibold"
            >
              Sign in
            </Link>
          </div>
        )}

        {message && (
          <StatusBanner tone="success">
            <p>{message}</p>
          </StatusBanner>
        )}
      </Surface>
    </AppShell>
  );
}
