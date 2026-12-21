"use client";

import { useState } from "react";
import { AppShell } from "@/components/app-shell";
import { IntentSearchCard } from "@/components/intent-search-card";
import { IntentResults } from "@/components/intent-results";
import { useConnectionStatus } from "@/lib/use-connection-status";
import type { CustomerLead } from "@/lib/types";

export default function IntentPage() {
  const { status } = useConnectionStatus();
  const serpApiReady = !!status?.serpapi?.keyPresent;
  const [items, setItems] = useState<CustomerLead[]>([]);

  return (
    <AppShell title="Customer Intent">
      <IntentSearchCard serpApiReady={serpApiReady} onResults={setItems} />
      <IntentResults items={items} />
    </AppShell>
  );
}
