import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";

export default function FollowUpsPage() {
  return (
    <AppShell title="Follow-ups">
      <Card className="p-6">
        <p className="text-sm font-medium">Follow-ups Due Today</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Follow-up list is wired in Step 4.
        </p>
      </Card>
    </AppShell>
  );
}
