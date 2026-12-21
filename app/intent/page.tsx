import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import { Card } from "@/components/ui/card";

export default function IntentPage() {
  return (
    <AppShell title="Customer Intent">
      <Card className="p-6">
        <p className="text-sm font-medium">Customer Intent</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Search public posts for intent. Wired in Step 3.
        </p>
      </Card>
    </AppShell>
  );
}
