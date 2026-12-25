"use client";

import { useState } from "react";
import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { toast } from "@/lib/toast";
import { Loader2, Search, ExternalLink } from "lucide-react";

export default function SaasCapturePage() {
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(false);
  const [competitors, setCompetitors] = useState<any[]>([]);
  const [related, setRelated] = useState<string[]>([]);

  async function onSearch() {
    if (!category.trim()) return;
    setLoading(true);
    try {
      const res = await api.searchSaasCompetitors(category.trim());
      setCompetitors(res.competitors);
      setRelated(res.relatedSearches);
    } catch (e: any) {
      toast(e?.message || "Search failed", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell title="SaaS Capture">
      <Card className="p-4 flex gap-3">
        <Input
          placeholder="Category (e.g. email marketing tools)"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="flex-1"
        />
        <Button onClick={onSearch} disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          Search
        </Button>
      </Card>

      {competitors.length > 0 && (
        <Card className="p-4 space-y-3">
          <h2 className="text-sm font-semibold">Top Organic Results</h2>
          <div className="space-y-2">
            {competitors.map((c, i) => (
              <div key={i} className="rounded-md border p-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-muted-foreground">#{c.rank}</span>
                  <a href={c.url} target="_blank" className="text-sm font-medium hover:underline">
                    {c.name}
                  </a>
                </div>
                <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{c.snippet}</p>
              </div>
            ))}
          </div>

          {related.length > 0 && (
            <div className="rounded-md bg-muted p-3">
              <p className="text-xs font-medium mb-2">Related searches</p>
              <div className="flex flex-wrap gap-2">
                {related.map((r, i) => (
                  <span key={i} className="text-xs bg-background rounded px-2 py-1 border">
                    {r}
                  </span>
                ))}
              </div>
            </div>
          )}
        </Card>
      )}
    </AppShell>
  );
}
