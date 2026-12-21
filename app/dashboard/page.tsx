"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { StatCards } from "@/components/stat-cards";
import { SearchCard } from "@/components/search-card";
import { LeadsTable } from "@/components/leads-table";
import { useConnectionStatus } from "@/lib/use-connection-status";

export default function DashboardPage() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const { status } = useConnectionStatus();
  const serpApiReady = !!status?.serpapi?.keyPresent;

  if (!mounted) return null; // server par kuch render na karein

  return (
    <AppShell title="Dashboard">
      <StatCards />
      <SearchCard serpApiReady={serpApiReady} />
      <LeadsTable />
    </AppShell>
  );
}
