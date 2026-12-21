"use client";

import { AppShell } from "@/components/app-shell";
import { StatCards } from "@/components/stat-cards";
import { SearchCard } from "@/components/search-card";
import { LeadsTable } from "@/components/leads-table";
import { useConnectionStatus } from "@/lib/use-connection-status";

export default function DashboardPage() {
  const { status } = useConnectionStatus();
  const serpApiReady = !!status?.serpapi?.keyPresent;

  return (
    <AppShell title="Dashboard">
      <StatCards />
      <SearchCard serpApiReady={serpApiReady} />
      <LeadsTable />
    </AppShell>
  );
}
