"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Loader2, CheckCircle2, AlertTriangle, Clock } from "lucide-react";
import { api } from "@/lib/api";
import { emitLeadsUpdated } from "@/lib/events";
import { SetupMessage } from "./setup-message";

const COUNTRIES = [
  "Pakistan",
  "United States",
  "United Kingdom",
  "Canada",
  "Australia",
  "UAE",
  "Saudi Arabia",
  "India",
  "Germany",
  "Singapore",
];

export function SearchCard({ serpApiReady }: { serpApiReady: boolean }) {
  const [niche, setNiche] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("Pakistan");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<{
    cached: boolean;
    creditsUsed: number;
    inserted?: number;
    count: number;
  } | null>(null);
  const [recent, setRecent] = useState<
    { _id: string; niche: string; city: string; country: string; createdAt: string }[]
  >([]);

  useEffect(() => {
    if (!serpApiReady) return;
    api
      .getRecentSearches()
      .then((res) => setRecent(res.searches))
      .catch(() => {});
  }, [serpApiReady]);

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
      // Refresh recent
      api
        .getRecentSearches()
        .then((res) => setRecent(res.searches))
        .catch(() => {});
    } catch (e: any) {
      setError(e?.message || "Search failed");
    } finally {
      setLoading(false);
    }
  }

  function useRecent(r: any) {
    setNiche(r.niche);
    setCity(r.city);
    setCountry(r.country);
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
        <Select value={country} onValueChange={setCountry}>
          <SelectTrigger>
            <SelectValue placeholder="Country" />
          </SelectTrigger>
          <SelectContent>
            {COUNTRIES.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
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

      {recent.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <Clock className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-[11px] text-muted-foreground">
            Recent:
          </span>
          {recent.slice(0, 5).map((r) => (
            <button
              key={r._id}
              onClick={() => useRecent(r)}
              className="text-[11px] rounded-full border px-2 py-0.5 hover:bg-accent"
            >
              {r.niche} · {r.city}
            </button>
          ))}
        </div>
      )}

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
