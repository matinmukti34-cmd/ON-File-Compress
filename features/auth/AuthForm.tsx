"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { Button, StatusBanner, Surface, TextInput } from "@/components/ui/Primitives";

export type AuthMode = "login" | "signup" | "forgot" | "reset";

export function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const configured = isSupabaseConfigured();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldError, setFieldError] = useState<{
    email?: string;
    password?: string;
    confirm?: string;
  }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const headings: Record<AuthMode, { title: string; subtitle: string; submit: string }> = {
    login: {
      title: "Sign in to ON File Compress",
      subtitle: "Sync theme preferences and metadata-only processing history across devices.",
      submit: "Sign in",
    },
    signup: {
      title: "Create an account",
      subtitle: "Optional for local tools. Unlocks synced preferences and saved metadata history.",
      submit: "Create account",
    },
    forgot: {
      title: "Reset your password",
      subtitle: "Enter your email address and we will send password recovery instructions.",
      submit: "Send reset link",
    },
    reset: {
      title: "Set a new password",
      subtitle: "Choose a strong password for your ON File Compress account.",
      submit: "Update password",
    },
  };

  const copy = headings[mode];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldError({});
    setFormError(null);
    setFormSuccess(null);

    const errors: { email?: string; password?: string; confirm?: string } = {};

    if (mode !== "reset") {
      if (!email.trim() || !email.includes("@")) {
        errors.email = "Enter a valid email address.";
      }
    }
    if (mode !== "forgot") {
      if (password.length < 8) {
        errors.password = "Password must be at least 8 characters.";
      }
    }
    if (mode === "signup" || mode === "reset") {
      if (password !== confirmPassword) {
        errors.confirm = "Passwords do not match.";
      }
    }

    if (Object.keys(errors).length > 0) {
      setFieldError(errors);
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setFormError(
        "Supabase authentication is not configured in this environment. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to enable accounts."
      );
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          setFormError("Unable to sign in with those credentials. Check your email and password.");
          return;
        }
        router.push("/dashboard");
        router.refresh();
      } else if (mode === "signup") {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) {
          setFormError(error.message);
          return;
        }
        setFormSuccess(
          "Account request received. Check your email inbox if confirmation is enabled, or sign in."
        );
      } else if (mode === "forgot") {
        const redirectBase =
          process.env.NEXT_PUBLIC_APP_URL ||
          (typeof window !== "undefined" ? window.location.origin : "http://localhost:3000");
        await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${redirectBase}/reset-password`,
        });
        setFormSuccess(
          "If an account exists for that email address, a password reset link has been sent."
        );
      } else if (mode === "reset") {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) {
          setFormError(error.message);
          return;
        }
        setFormSuccess("Password updated. You can now continue to your workspace.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 sm:px-6 py-12">
      <Surface className="p-6 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold">{copy.title}</h1>
          <p className="text-sm text-[var(--color-text-secondary)]">{copy.subtitle}</p>
        </div>

        {!configured && (
          <StatusBanner tone="info" title="Supabase Auth not configured">
            <p>
              Account sign-in requires <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
              <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>. All local image tools remain available
              without an account.
            </p>
          </StatusBanner>
        )}

        {formError && (
          <StatusBanner tone="danger">
            <p>{formError}</p>
          </StatusBanner>
        )}

        {formSuccess && (
          <StatusBanner tone="success">
            <p>{formSuccess}</p>
          </StatusBanner>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {mode !== "reset" && (
            <TextInput
              label="Email address"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={fieldError.email}
              required
            />
          )}

          {mode !== "forgot" && (
            <TextInput
              label={mode === "reset" ? "New password" : "Password"}
              type="password"
              name="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              placeholder="At least 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={fieldError.password}
              required
            />
          )}

          {(mode === "signup" || mode === "reset") && (
            <TextInput
              label="Confirm password"
              type="password"
              name="confirmPassword"
              autoComplete="new-password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={fieldError.confirm}
              required
            />
          )}

          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? "Submitting..." : copy.submit}
          </Button>
        </form>

        <div className="pt-2 border-t border-[var(--color-border)] text-sm text-[var(--color-text-secondary)] flex flex-wrap items-center justify-between gap-2">
          {mode === "login" && (
            <>
              <Link href="/forgot-password" className="hover:text-[var(--color-text-primary)] underline underline-offset-4">
                Forgot password?
              </Link>
              <Link href="/signup" className="text-[var(--color-brand-text)] font-medium underline underline-offset-4">
                Create account
              </Link>
            </>
          )}
          {mode === "signup" && (
            <Link href="/login" className="text-[var(--color-brand-text)] font-medium underline underline-offset-4">
              Already have an account? Sign in
            </Link>
          )}
          {(mode === "forgot" || mode === "reset") && (
            <Link href="/login" className="text-[var(--color-brand-text)] font-medium underline underline-offset-4">
              Back to sign in
            </Link>
          )}
        </div>
      </Surface>
    </div>
  );
}
