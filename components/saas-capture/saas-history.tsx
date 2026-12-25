"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { api } from "@/lib/api";
import { CopyButton } from "./copy-button";
import { Clock, ExternalLink, ChevronDown, ChevronUp } from "lucide-react";

export function SaasHistory() {
  const [history, setHistory] = useState<{
    competitorSearches: any[];
    contentQueries: any[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    api
      .getSaasHistory(20)
      .then(setHistory)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <Card className="p-4">
        <div className="h-6 w-32 rounded bg-muted animate-pulse" />
      </Card>
    );
  }

  if (!history) return null;

  const total =
    history.competitorSearches.length + history.contentQueries.length;

  if (total === 0) {
    return (
      <Card className="p-6 text-center">
        <p className="text-sm font-medium">No saved searches yet</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Searches are saved automatically when you run a category or content
          search.
        </p>
      </Card>
    );
  }

  return (
    <Card className="p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-muted-foreground" />
          <h2 className="text-sm font-semibold">Saved History</h2>
        </div>
        <span className="text-xs text-muted-foreground">
          {total} saved
        </span>
      </div>

      <div className="space-y-2">
        {/* Competitor searches */}
        {history.competitorSearches.map((s) => {
          const isExpanded = expandedId === s._id;
          return (
            <div key={s._id} className="rounded-md border">
              <button
                onClick={() =>
                  setExpandedId(isExpanded ? null : s._id)
                }
                className="w-full flex items-center justify-between px-3 py-2 text-left"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">
                    Category: {s.category}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {s.competitors.length} results ·{" "}
                    {new Date(s.createdAt).toLocaleDateString()}
                  </p>
                </div>
                {isExpanded ? (
                  <ChevronUp className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                )}
              </button>

              {isExpanded && (
                <div className="px-3 pb-3 space-y-2">
                  <div className="flex justify-end">
                    <CopyButton
                      text={s.competitors
                        .map((c: any) => `#${c.rank} ${c.name}\n${c.url}`)
                        .join("\n\n")}
                      label="Copy all results"
                    />
                  </div>
                  {s.competitors.slice(0, 5).map((c: any, i: number) => (
                    <div
                      key={i}
                      className="flex items-start justify-between gap-2 rounded border p-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-medium line-clamp-1">
                          #{c.rank} {c.name}
                        </p>
                        <a
                          href={c.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline dark:text-blue-400 line-clamp-1"
                        >
                          {c.url}
                        </a>
                      </div>
                      <CopyButton text={c.url} size="icon" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {/* Content queries */}
        {history.contentQueries.map((q) => {
          const isExpanded = expandedId === q._id;
          return (
            <div key={q._id} className="rounded-md border">
              <button
                onClick={() =>
                  setExpandedId(isExpanded ? null : q._id)
                }
                className="w-full flex items-center justify-between px-3 py-2 text-left"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{q.query}</p>
                  <p className="text-[11px] text-muted-foreground">
                    Tool: {q.toolName} · {q.results.length} results ·{" "}
                    {new Date(q.createdAt).toLocaleDateString()}
                  </p>
                </div>
                {isExpanded ? (
                  <ChevronUp className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                )}
              </button>

              {isExpanded && (
                <div className="px-3 pb-3 space-y-2">
                  <div className="flex justify-end">
                    <CopyButton
                      text={q.results
                        .map((r: any) => `#${r.rank} ${r.name}\n${r.url}`)
                        .join("\n\n")}
                      label="Copy all results"
                    />
                  </div>
                  {q.results.slice(0, 5).map((r: any, i: number) => (
                    <div
                      key={i}
                      className="flex items-start justify-between gap-2 rounded border p-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-medium line-clamp-1">
                          #{r.rank} {r.name}
                        </p>
                        <a
                          href={r.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline dark:text-blue-400 line-clamp-1"
                        >
                          {r.url}
                        </a>
                      </div>
                      <CopyButton text={r.url} size="icon" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
