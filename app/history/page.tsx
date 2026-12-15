import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { HistoryView } from "@/features/account/HistoryView";

export const metadata: Metadata = { title: "Processing History" };

export default function HistoryPage() {
  return (
    <AppShell
      title="Processing history"
      description="Metadata-only log of your image processing runs. Image bytes are never stored."
    >
      <HistoryView />
    </AppShell>
  );
}
