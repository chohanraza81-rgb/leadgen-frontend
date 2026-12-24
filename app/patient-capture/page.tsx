"use client";

import { useState } from "react";
import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LeadSelector } from "@/components/patient-capture/lead-selector";
import { GbpAuditCard } from "@/components/patient-capture/gbp-audit-card";
import { CompetitorTable } from "@/components/patient-capture/competitor-table";
import { SeoContentList } from "@/components/patient-capture/seo-content-list";
import { ReviewRequests } from "@/components/patient-capture/review-requests";
import { usePatientCapture } from "@/lib/use-patient-capture";
import { useConnectionStatus } from "@/lib/use-connection-status";
import { SetupMessage } from "@/components/setup-message";
import { Loader2, Sparkles, RefreshCw } from "lucide-react";

export default function PatientCapturePage() {
  const { status } = useConnectionStatus();
  const serpApiReady = !!status?.serpapi?.keyPresent;
  const [leadId, setLeadId] = useState<string | null>(null);

  const {
    gbpAudit,
    competitors,
    seoItems,
    reviews,
    loading,
    error,
    reload,
    runFull,
    retryGbp,
    addReview,
    markSent,
    markCompleted,
  } = usePatientCapture(leadId);

  if (!serpApiReady) {
    return (
      <AppShell title="Patient Capture">
        <SetupMessage
          title="SerpApi key missing"
          message="Add SERPAPI_KEY in backend .env and restart to enable patient capture."
        />
      </AppShell>
    );
  }

  return (
    <AppShell title="Patient Capture">
      <LeadSelector value={leadId} onChange={setLeadId} />

      {leadId && (
        <>
          <Card className="p-4 flex flex-wrap items-center gap-3">
            <Button onClick={runFull} disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Running capture
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Run Full Capture
                </>
              )}
            </Button>
            <Button variant="outline" onClick={reload} disabled={loading}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh
            </Button>
            <p className="text-xs text-muted-foreground">
              Runs GBP audit + competitor analysis + SEO content in one click.
            </p>
          </Card>

          {error && (
            <div className="rounded-md bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-400">
              {error}
            </div>
          )}

          <div className="grid gap-4">
            <GbpAuditCard
              audit={gbpAudit}
              loading={loading}
              onRetry={retryGbp}
            />
            <CompetitorTable competitors={competitors} />
            <SeoContentList items={seoItems} />
            <ReviewRequests
              reviews={reviews}
              onAdd={addReview}
              onMarkSent={markSent}
              onMarkCompleted={markCompleted}
            />
          </div>
        </>
      )}

      {!leadId && (
        <Card className="p-6 text-center">
          <p className="text-sm font-medium">Select a lead to start</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Choose a business above to run patient capture.
          </p>
        </Card>
      )}
    </AppShell>
  );
}
