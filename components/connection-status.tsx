"use client";

import { useConnectionStatus } from "@/lib/use-connection-status";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Check, X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const DOT = "inline-block h-2 w-2 rounded-full";
const COLORS = {
  live: "bg-emerald-500",
  partial: "bg-amber-500",
  offline: "bg-red-500",
  loading: "bg-muted-foreground",
};

const LABELS = {
  live: "Live",
  partial: "Partial",
  offline: "Offline",
  loading: "Checking",
};

export function ConnectionStatus() {
  const { state, status, lastError, refresh } = useConnectionStatus();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          className={cn(
            "flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
            "hover:bg-accent"
          )}
        >
          {state === "loading" ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <span className={cn(DOT, COLORS[state])} />
          )}
          <span className="hidden sm:inline">{LABELS[state]}</span>
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">Connection Status</p>
            <button
              onClick={refresh}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              Refresh
            </button>
          </div>

          <div className="space-y-2 text-sm">
            <Row label="Backend" ok={!!status?.backend} error={lastError} />
            <Row label="Internet" ok={!!status?.internet} />
            <Row
              label="SerpApi key"
              ok={!!status?.serpapi?.keyPresent}
            />
            <Row
              label="SerpApi reachable"
              ok={!!status?.serpapi?.reachable}
            />
            <Row label="Gemini key" ok={!!status?.gemini?.keyPresent} />
          </div>

          {status?.serpapi?.remainingSearches !== null &&
            status?.serpapi?.remainingSearches !== undefined && (
              <div className="rounded-md bg-muted px-2 py-1.5 text-xs">
                Remaining searches:{" "}
                <span className="font-semibold">
                  {status.serpapi.remainingSearches}
                </span>
              </div>
            )}

          {status?.checkedAt && (
            <p className="text-[11px] text-muted-foreground">
              Last checked: {new Date(status.checkedAt).toLocaleTimeString()}
            </p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function Row({
  label,
  ok,
  error,
}: {
  label: string;
  ok: boolean;
  error?: string | null;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      {ok ? (
        <Check className="h-4 w-4 text-emerald-500" />
      ) : (
        <X className="h-4 w-4 text-red-500" />
      )}
      {error && !ok && label === "Backend" && (
        <span className="sr-only">{error}</span>
      )}
    </div>
  );
}
