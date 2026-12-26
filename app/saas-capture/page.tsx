"use client";

import { useState } from "react";
import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { toast } from "@/lib/toast";
import { ContentAnalysis } from "@/components/saas-capture/content-analysis";
import { CopyButton } from "@/components/saas-capture/copy-button";
import { SaasHistory } from "@/components/saas-capture/saas-history";
import {
  Loader2,
  Search,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  HelpCircle,
} from "lucide-react";

const TOOL_SUGGESTIONS = [
  "Helium 10",
  "Jungle Scout",
  "Ahrefs",
  "Semrush",
  "Notion",
  "Zapier",
  "HubSpot",
  "Mailchimp",
  "Shopify",
  "Canva",
  "ChatGPT",
  "Claude",
  "Jasper",
  "Surfer SEO",
  "Moz",
  "Grammarly",
];

interface Competitor {
  name: string;
  url: string;
  snippet: string;
  rank: number;
}

interface ContentQuery {
  query: string;
  results: Competitor[];
  relatedSearches: string[];
  peopleAlsoAsk: string[];
}

export default function SaasCapturePage() {
  const [category, setCategory] = useState("");
  const [toolName, setToolName] = useState("");
  const [loadingCompetitors, setLoadingCompetitors] = useState(false);
  const [loadingContent, setLoadingContent] = useState(false);
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const [related, setRelated] = useState<string[]>([]);
  const [contentQueries, setContentQueries] = useState<ContentQuery[]>([]);
  const [expandedQuery, setExpandedQuery] = useState<string | null>(null);
  const [historyKey, setHistoryKey] = useState(0);

  async function onSearchCompetitors() {
    if (!category.trim()) return;
    setLoadingCompetitors(true);
    try {
      const res = await api.searchSaasCompetitors(category.trim());
      setCompetitors(res.competitors);
      setRelated(res.relatedSearches);
      setHistoryKey((k) => k + 1);
    } catch (e: any) {
      toast(e?.message || "Search failed", "error");
    } finally {
      setLoadingCompetitors(false);
    }
  }

  async function onSearchContent() {
    if (!toolName.trim()) return;
    setLoadingContent(true);
    try {
      const res = await api.searchSaasContent(toolName.trim());
      setContentQueries(res.queries);
      setHistoryKey((k) => k + 1);
    } catch (e: any) {
      toast(e?.message || "Content search failed", "error");
    } finally {
      setLoadingContent(false);
    }
  }

  return (
    <AppShell title="SaaS Capture">
      {/* Section 1: Category search */}
      <Card className="p-4 space-y-3">
        <div>
          <h2 className="text-sm font-semibold">Category Search</h2>
          <p className="text-xs text-muted-foreground">
            Find top organic results for a category — see who ranks and what
            they write.
          </p>
        </div>
        <div className="flex gap-3">
          <Input
            placeholder="Category (e.g. seo tools, ai tools, crm software)"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="flex-1"
          />
          <Button onClick={onSearchCompetitors} disabled={loadingCompetitors}>
            {loadingCompetitors ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
            Search
          </Button>
        </div>
      </Card>

      {competitors.length > 0 && (
        <Card className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Top Organic Results</h2>
            <CopyButton
              text={competitors
                .map((c) => `#${c.rank} ${c.name}\n${c.url}`)
                .join("\n\n")}
              label="Copy all"
            />
          </div>
          <div className="space-y-2">
            {competitors.map((c, i) => (
              <div key={i} className="rounded-md border p-3">
                <div className="flex items-start gap-2">
                  <span className="text-xs font-mono text-muted-foreground mt-0.5">
                    #{c.rank}
                  </span>
                  <div className="min-w-0 flex-1">
                    <a
                      href={c.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium hover:underline line-clamp-2"
                    >
                      {c.name}
                    </a>
                    <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                      {c.snippet}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <CopyButton text={c.url} size="icon" />
                    <a
                      href={c.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {related.length > 0 && (
            <div className="rounded-md bg-muted p-3">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-medium">Related searches</p>
                <CopyButton text={related.join("\n")} label="Copy all" />
              </div>
              <div className="flex flex-wrap gap-2">
                {related.map((r, i) => (
                  <span
                    key={i}
                    className="text-xs bg-background rounded px-2 py-1 border"
                  >
                    {r}
                  </span>
                ))}
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Section 2: Content queries */}
      <Card className="p-4 space-y-3">
        <div>
          <h2 className="text-sm font-semibold">Content Queries</h2>
          <p className="text-xs text-muted-foreground">
            Enter a tool name to get blog post ideas — alternatives, pricing,
            reviews, and comparisons.
          </p>
        </div>
        <div className="flex gap-3">
          <Input
            placeholder="Tool name only (e.g. Helium 10, Ahrefs, Notion)"
            value={toolName}
            onChange={(e) => setToolName(e.target.value)}
            className="flex-1"
          />
          <Button onClick={onSearchContent} disabled={loadingContent}>
            {loadingContent ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Lightbulb className="h-4 w-4" />
            )}
            Get Content Ideas
          </Button>
        </div>
        <div>
          <p className="text-[11px] text-muted-foreground mb-1.5">
            Quick pick:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {TOOL_SUGGESTIONS.map((t) => (
              <button
                key={t}
                onClick={() => setToolName(t)}
                className="text-[11px] rounded-full border px-2 py-0.5 hover:bg-accent"
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <p className="text-[11px] text-muted-foreground">
          Enter the exact tool name — e.g. "Helium 10" (not "Helium"),
          "Ahrefs" (not "Ahref"), "Notion" (not "Notion app").
        </p>
      </Card>

      {contentQueries.length > 0 && (
        <div className="space-y-3">
          {contentQueries.map((cq) => {
            const isExpanded = expandedQuery === cq.query;
            return (
              <Card key={cq.query} className="p-4">
                <button
                  onClick={() =>
                    setExpandedQuery(isExpanded ? null : cq.query)
                  }
                  className="w-full flex items-center justify-between text-left"
                >
                  <div>
                    <p className="text-sm font-medium">{cq.query}</p>
                    <p className="text-xs text-muted-foreground">
                      {cq.results.length} results ·{" "}
                      {cq.relatedSearches.length} related ·{" "}
                      {cq.peopleAlsoAsk.length} questions
                    </p>
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  )}
                </button>

                {isExpanded && (
                  <div className="mt-4 space-y-4">
                    <ContentAnalysis
                      urls={cq.results.slice(0, 5).map((r) => r.url)}
                      query={cq.query}
                    />

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-xs font-medium">
                          Top Organic Results
                        </p>
                        <CopyButton
                          text={cq.results
                            .map((r) => `#${r.rank} ${r.name}\n${r.url}`)
                            .join("\n\n")}
                          label="Copy all"
                        />
                      </div>
                      <div className="space-y-2">
                        {cq.results.slice(0, 5).map((r, i) => (
                          <div
                            key={i}
                            className="rounded-md border p-2.5 text-xs"
                          >
                            <div className="flex items-start gap-2">
                              <span className="font-mono text-muted-foreground">
                                #{r.rank}
                              </span>
                              <div className="min-w-0 flex-1">
                                <a
                                  href={r.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="font-medium hover:underline line-clamp-1"
                                >
                                  {r.name}
                                </a>
                                <p className="mt-0.5 text-muted-foreground line-clamp-2">
                                  {r.snippet}
                                </p>
                              </div>
                              <CopyButton text={r.url} size="icon" />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {cq.peopleAlsoAsk.length > 0 && (
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-xs font-medium flex items-center gap-1">
                            <HelpCircle className="h-3.5 w-3.5" />
                            People Also Ask
                          </p>
                          <CopyButton
                            text={cq.peopleAlsoAsk.join("\n")}
                            label="Copy all"
                          />
                        </div>
                        <div className="space-y-1">
                          {cq.peopleAlsoAsk.slice(0, 8).map((q, i) => (
                            <p
                              key={i}
                              className="text-xs text-muted-foreground"
                            >
                              · {q}
                            </p>
                          ))}
                        </div>
                      </div>
                    )}

                    {cq.relatedSearches.length > 0 && (
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-xs font-medium">
                            Related Searches
                          </p>
                          <CopyButton
                            text={cq.relatedSearches.join("\n")}
                            label="Copy all"
                          />
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {cq.relatedSearches.slice(0, 10).map((r, i) => (
                            <span
                              key={i}
                              className="text-xs bg-muted rounded px-2 py-1"
                            >
                              {r}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Saved history */}
      <SaasHistory key={historyKey} />
    </AppShell>
  );
}
