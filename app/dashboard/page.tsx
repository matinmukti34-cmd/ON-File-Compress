import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { DashboardView } from "@/features/account/DashboardView";

export const metadata: Metadata = { title: "Workspace Overview" };

export default function DashboardPage() {
  return (
    <AppShell
      title="Workspace overview"
      description="Launch image workflows and inspect metadata from your recent runs."
    >
      <DashboardView />
    </AppShell>
  );
}
