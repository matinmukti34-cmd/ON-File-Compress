"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { SettingsNav } from "@/features/account/SettingsNav";
import { Button, StatusBanner, Surface, TextInput } from "@/components/ui/Primitives";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default function ProfileSettingsPage() {
  const configured = isSupabaseConfigured();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    supabase.auth.getUser().then(async ({ data }: { data: { user: { id: string; email?: string } | null } }) => {
      if (!data.user) return;
      setEmail(data.user.email ?? null);
      const { data: profile } = await supabase
        .from("profiles")
        .select("display_name")
        .eq("id", data.user.id)
        .maybeSingle();
      if (profile?.display_name) setDisplayName(profile.display_name);
    });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setSaving(true);
    setStatusMsg(null);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setStatusMsg("Sign in to save profile changes.");
        return;
      }
      const { error } = await supabase.from("profiles").upsert({
        id: user.id,
        display_name: displayName.trim(),
        updated_at: new Date().toISOString(),
      });
      setStatusMsg(error ? error.message : "Profile saved.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell
      title="Profile settings"
      description="Manage your account display name when signed in."
    >
      <SettingsNav />
      <Surface className="p-5 sm:p-6 space-y-5 max-w-xl">
        {!configured ? (
          <StatusBanner tone="info" title="Account sync requires Supabase">
            <p>
              Set <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
              <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to enable account profiles.
            </p>
          </StatusBanner>
        ) : !email ? (
          <StatusBanner tone="info" title="Sign in required for profile settings">
            <p>
              <Link href="/login" className="font-semibold underline underline-offset-4">
                Sign in
              </Link>{" "}
              to edit your saved profile.
            </p>
          </StatusBanner>
        ) : null}

        {statusMsg && (
          <StatusBanner tone="info">
            <p>{statusMsg}</p>
          </StatusBanner>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <TextInput
            label="Display name"
            placeholder="Your name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            disabled={!email}
          />
          <Button type="submit" disabled={!email || saving}>
            {saving ? "Saving..." : "Save profile"}
          </Button>
        </form>
      </Surface>
    </AppShell>
  );
}
