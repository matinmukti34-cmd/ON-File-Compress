"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { readLocalHistory } from "@/lib/image-processing/local-history";
import { formatBytes } from "@/lib/config/file-policy";
import type { HistoryRecord } from "@/lib/image-processing/types";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { StatusBanner, Surface } from "@/components/ui/Primitives";

export function DashboardView() {
  const [records, setRecords] = useState<HistoryRecord[]>([]);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const supabaseReady = isSupabaseConfigured();

  useEffect(() => {
    setRecords(readLocalHistory());
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      supabase.auth.getUser().then(({ data }: { data: { user: { email?: string } | null } }) => {
        setUserEmail(data.user?.email ?? null);
      });
    }
  }, []);

  const totalSavedBytes = records.reduce(
    (sum, item) => sum + Math.max(0, item.inputSizeBytes - item.outputSizeBytes),
    0
  );

  return (
    <div className="space-y-6">
      {!supabaseReady ? (
        <StatusBanner tone="info" title="Guest local workspace">
          <p>
            You are using ON File Compress locally. Cloud preference sync and multi-device history
            require Supabase credentials in <code>.env.local</code>.
          </p>
        </StatusBanner>
      ) : !userEmail ? (
        <StatusBanner tone="info" title="Sign in to sync history across devices">
          <p>
            Local tools work without an account.{" "}
            <Link href="/login" className="font-semibold underline underline-offset-4">
              Sign in
            </Link>{" "}
            to save metadata history and theme preferences to your account.
          </p>
        </StatusBanner>
      ) : (
        <StatusBanner tone="success" title="Signed in">
          <p>Account active for {userEmail}. Metadata history syncs without storing image bytes.</p>
        </StatusBanner>
      )}

      <Surface className="p-5 sm:p-6 space-y-4">
        <h2 className="text-lg font-bold">Start a workflow</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            { href: "/compress", name: "Compress", note: "Reduce byte size locally" },
            { href: "/convert", name: "Convert", note: "PNG, JPEG, WebP, AVIF" },
            { href: "/resize", name: "Resize", note: "Exact pixels or percentage" },
            { href: "/enhance", name: "Enhance", note: "Manual pixel adjustments" },
            { href: "/remove-background", name: "Remove background", note: "External API cutout" },
          ].map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="p-4 rounded-[var(--radius-md)] bg-[var(--color-surface-2)] border border-[var(--color-border)] hover:border-[var(--color-brand)] transition-colors duration-[var(--duration-fast)] space-y-1"
            >
              <p className="text-sm font-semibold text-[var(--color-text-primary)]">{tool.name}</p>
              <p className="text-xs text-[var(--color-text-secondary)]">{tool.note}</p>
            </Link>
          ))}
        </div>
      </Surface>

      <Surface className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold">Recent local activity</h2>
            {records.length > 0 && (
              <p className="text-xs text-[var(--color-text-secondary)] tabular-nums">
                {records.length} recorded run(s) in this browser | {formatBytes(totalSavedBytes)}{" "}
                reduced across completed outputs.
              </p>
            )}
          </div>
          {records.length > 0 && (
            <Link
              href="/history"
              className="text-sm font-medium text-[var(--color-brand-text)] underline underline-offset-4"
            >
              View full history
            </Link>
          )}
        </div>

        {records.length === 0 ? (
          <div className="rounded-[var(--radius-md)] border border-dashed border-[var(--color-border-strong)] p-6 text-center space-y-2">
            <p className="text-sm font-semibold text-[var(--color-text-primary)]">
              No processed files recorded yet
            </p>
            <p className="text-xs text-[var(--color-text-secondary)]">
              Run a compression, conversion, or resize job to inspect real metadata here.
            </p>
            <Link
              href="/compress"
              className="mt-2 min-h-[40px] px-4 inline-flex items-center rounded-[var(--radius-md)] bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold"
            >
              Compress an image
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-[var(--color-border)]">
            {records.slice(0, 5).map((rec) => (
              <li key={rec.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                <div className="min-w-0">
                  <p className="font-medium truncate">{rec.fileName}</p>
                  <p className="text-xs text-[var(--color-text-secondary)] tabular-nums">
                    {rec.operation} | {rec.inputFormat} to {rec.outputFormat} |{" "}
                    {formatBytes(rec.inputSizeBytes)} to {formatBytes(rec.outputSizeBytes)}
                  </p>
                </div>
                <span className="text-xs text-[var(--color-text-secondary)] tabular-nums">
                  {rec.outputWidth}x{rec.outputHeight}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Surface>
    </div>
  );
}
