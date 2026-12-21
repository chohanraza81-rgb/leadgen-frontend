"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Search, Loader2, CheckCircle2, AlertTriangle } from "lucide-react";
import { api } from "@/lib/api";
import { emitLeadsUpdated } from "@/lib/events";
import { SetupMessage } from "./setup-message";

export function SearchCard({ serpApiReady }: { serpApiReady: boolean }) {
  const [niche, setNiche] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<{
    cached: boolean;
    creditsUsed: number;
    inserted?: number;
    count: number;
  } | null>(null);

  if (!serpApiReady) {
    return (
      <SetupMessage
        title="SerpApi key missing"
        message="Add SERPAPI_KEY in backend .env and restart the backend to enable search."
      />
    );
  }

  async function onSearch() {
    if (!niche.trim() || !city.trim() || !country.trim()) {
      setError("Niche, city and country are required.");
      return;
    }
    setLoading(true);
    setError(null);
    setSummary(null);
    try {
      const res = await api.searchBusiness({
        niche: niche.trim(),
        city: city.trim(),
        country: country.trim(),
      });
      setSummary({
        cached: res.cached,
        creditsUsed: res.creditsUsed,
        inserted: res.inserted,
        count: res.leads.length,
      });
      emitLeadsUpdated();
    } catch (e: any) {
      setError(e?.message || "Search failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="p-4 space-y-3">
      <div className="grid gap-3 md:grid-cols-4">
        <Input
          placeholder="Niche (e.g. restaurants)"
          value={niche}
          onChange={(e) => setNiche(e.target.value)}
          disabled={loading}
        />
        <Input
          placeholder="City"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          disabled={loading}
        />
        <Input
          placeholder="Country"
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          disabled={loading}
        />
        <Button onClick={onSearch} disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Searching
            </>
          ) : (
            <>
              <Search className="mr-2 h-4 w-4" />
              Find Leads
            </>
          )}
        </Button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-md bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-400">
          <AlertTriangle className="h-4 w-4" />
          {error}
        </div>
      )}

      {summary && (
        <div className="flex items-center gap-2 rounded-md bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 className="h-4 w-4" />
          {summary.cached ? (
            <span>
              Cache hit — 0 credits used. {summary.count} leads loaded.
            </span>
          ) : (
            <span>
              Search complete — {summary.creditsUsed} credit
              {summary.creditsUsed === 1 ? "" : "s"} used.{" "}
              {summary.inserted ?? 0} new leads inserted, {summary.count} shown.
            </span>
          )}
        </div>
      )}
    </Card>
  );
}
