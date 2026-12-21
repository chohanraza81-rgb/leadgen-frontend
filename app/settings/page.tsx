"use client";

import { AppShell } from "@/components/app-shell";
import { useConnectionStatus } from "@/lib/use-connection-status";
import { Card } from "@/components/ui/card";
import { Check, X, Loader2 } from "lucide-react";

export default function SettingsPage() {
  const { state, status, lastError } = useConnectionStatus();

  return (
    <AppShell title="Settings">
      <Card className="p-6 space-y-4">
        <div>
          <p className="text-sm font-semibold">API Status</p>
          <p className="text-xs text-muted-foreground mt-1">
            Live connection checks against the backend.
          </p>
        </div>

        {state === "loading" ? (
          <div className="flex items-center gap-2 text-sm">
            <Loader2 className="h-4 w-4 animate-spin" />
            Checking...
          </div>
        ) : (
          <div className="space-y-2 text-sm">
            <Row label="Backend" ok={!!status?.backend} />
            <Row label="Internet" ok={!!status?.internet} />
            <Row label="SerpApi key" ok={!!status?.serpapi?.keyPresent} />
            <Row label="SerpApi reachable" ok={!!status?.serpapi?.reachable} />
            <Row label="Gemini key" ok={!!status?.gemini?.keyPresent} />
            {lastError && (
              <p className="text-xs text-red-500">{lastError}</p>
            )}
          </div>
        )}

        <div className="rounded-md bg-muted p-3 text-xs text-muted-foreground">
          <p className="font-medium text-foreground mb-1">Setup</p>
          <p>
            1. Start backend: <code>cd backend && npm run dev</code>
          </p>
          <p>
            2. In <code>backend/.env</code> set{" "}
            <code>MONGODB_URI</code>, <code>SERPAPI_KEY</code>,{" "}
            <code>GEMINI_API_KEY</code>.
          </p>
          <p>
            3. In <code>frontend/.env.local</code> set{" "}
            <code>NEXT_PUBLIC_API_URL=http://localhost:4000</code>.
          </p>
        </div>
      </Card>
    </AppShell>
  );
}

function Row({ label, ok }: { label: string; ok: boolean }) {
  return (
    <div className="flex items-center justify-between max-w-xs">
      <span className="text-muted-foreground">{label}</span>
      {ok ? (
        <Check className="h-4 w-4 text-emerald-500" />
      ) : (
        <X className="h-4 w-4 text-red-500" />
      )}
    </div>
  );
}
