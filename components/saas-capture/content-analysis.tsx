"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { toast } from "@/lib/toast";
import {
  Loader2,
  BarChart3,
  FileText,
  ListTree,
  ExternalLink,
  AlertTriangle,
} from "lucide-react";

interface AnalysisResult {
  pages: {
    url: string;
    title: string;
    wordCount: number;
    h1: string[];
    h2: string[];
    h3: string[];
    metaDescription: string;
  }[];
  averageWordCount: number;
  commonH2s: string[];
  commonH3s: string[];
  totalAnalyzed: number;
}

export function ContentAnalysis({ urls }: { urls: string[] }) {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);

  async function onAnalyze() {
    if (urls.length === 0) return;
    setLoading(true);
    try {
      const res = await api.analyzeCompetitors(urls.slice(0, 5));
      setResult(res);
      if (res.totalAnalyzed === 0) {
        toast("Could not analyze any pages", "error");
      }
    } catch (e: any) {
      toast(e?.message || "Analysis failed", "error");
    } finally {
      setLoading(false);
    }
  }

  if (!result) {
    return (
      <Card className="p-4 flex items-center justify-between">
        <div>
          <p className="text-sm font-medium">Competitor Content Analysis</p>
          <p className="text-xs text-muted-foreground">
            Fetch top 5 results and extract word count, headings, and structure.
          </p>
        </div>
        <Button onClick={onAnalyze} disabled={loading} size="sm">
          {loading ? (
            <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
          ) : (
            <BarChart3 className="mr-2 h-3.5 w-3.5" />
          )}
          Analyze
        </Button>
      </Card>
    );
  }

  return (
    <Card className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium">Competitor Content Analysis</p>
          <p className="text-xs text-muted-foreground">
            {result.totalAnalyzed} page(s) analyzed
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={onAnalyze}
          disabled={loading}
        >
          {loading ? (
            <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
          ) : (
            <BarChart3 className="mr-2 h-3.5 w-3.5" />
          )}
          Re-analyze
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-md border p-3">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <FileText className="h-4 w-4" />
            <span className="text-[10px] uppercase tracking-wide">
              Avg word count
            </span>
          </div>
          <div className="mt-1 text-2xl font-semibold">
            {result.averageWordCount}
          </div>
          <p className="text-[10px] text-muted-foreground">
            Target: {Math.max(1500, Math.round(result.averageWordCount * 1.1))}+
            words
          </p>
        </div>
        <div className="rounded-md border p-3">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <ListTree className="h-4 w-4" />
            <span className="text-[10px] uppercase tracking-wide">
              Pages analyzed
            </span>
          </div>
          <div className="mt-1 text-2xl font-semibold">
            {result.totalAnalyzed}
          </div>
        </div>
      </div>

      {/* Per-page breakdown */}
      <div>
        <p className="text-xs font-medium mb-2">Per-page breakdown</p>
        <div className="space-y-2">
          {result.pages.map((p) => (
            <div key={p.url} className="rounded-md border p-2.5 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium hover:underline line-clamp-1"
                  >
                    {p.title || p.url}
                  </a>
                  <p className="text-muted-foreground">
                    {p.wordCount} words · {p.h2.length} H2 · {p.h3.length} H3
                  </p>
                </div>
                <a
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 text-muted-foreground hover:text-foreground"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Common H2s */}
      {result.commonH2s.length > 0 && (
        <div>
          <p className="text-xs font-medium mb-2">
            Common H2 topics (covered by multiple competitors)
          </p>
          <div className="space-y-1">
            {result.commonH2s.map((h, i) => (
              <div
                key={i}
                className="rounded-md bg-muted px-2.5 py-1.5 text-xs"
              >
                {h}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Common H3s */}
      {result.commonH3s.length > 0 && (
        <div>
          <p className="text-xs font-medium mb-2">
            Common H3 subtopics
          </p>
          <div className="space-y-1">
            {result.commonH3s.map((h, i) => (
              <div
                key={i}
                className="rounded-md bg-muted px-2.5 py-1.5 text-xs"
              >
                {h}
              </div>
            ))}
          </div>
        </div>
      )}

      {result.totalAnalyzed === 0 && (
        <div className="rounded-md bg-amber-500/10 px-3 py-2 flex items-start gap-2 text-xs text-amber-700 dark:text-amber-400">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>
            Could not analyze any pages. Some sites may block bots or require
            JavaScript to render. Try a different query or fewer URLs.
          </span>
        </div>
      )}
    </Card>
  );
}
