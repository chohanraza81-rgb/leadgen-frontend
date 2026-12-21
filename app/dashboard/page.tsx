import { AppShell } from "@/components/app-shell";
import { StatCards } from "@/components/stat-cards";
import { SearchCard } from "@/components/search-card";
import { LeadsTable } from "@/components/leads-table";

export default function DashboardPage() {
  return (
    <AppShell title="Dashboard">
      <StatCards />
      <SearchCard />
      <LeadsTable />
    </AppShell>
  );
}
