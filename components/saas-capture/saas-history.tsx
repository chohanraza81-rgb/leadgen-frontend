"use client";

import { useEffect, useState, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { api } from "@/lib/api";
import { toast } from "@/lib/toast";
import { CopyButton } from "./copy-button";
import {
  Clock,
  ChevronDown,
  ChevronUp,
  Trash2,
} from "lucide-react";

interface HistoryContentQuery {
  _id: string;
  toolName: string;
  query: string;
  results: {
    name: string;
    url: string;
    snippet: string;
    rank: number;
  }[];
  relatedSearches: string[];
  peopleAlsoAsk: string[];
  createdAt: string;
}

interface HistoryCompetitorSearch {
  _id: string;
  type: string;
  category: string | null;
  query: string;
  competitors: {
    name: string;
    url: string;
    snippet: string;
    rank: number;
  }[];
  relatedSearches: string[];
  createdAt: string;
}

export function SaasHistory() {
  const [history, setHistory] = useState<{
    competitorSearches: HistoryCompetitorSearch[];
    contentQueries: HistoryContentQuery[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<{
    type: "competitor" | "content";
    id: string;
    label: string;
  } | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const res = await api.getSaasHistory(20);
      setHistory(res as unknown as {
        competitorSearches: HistoryCompetitorSearch[];
        contentQueries: HistoryContentQuery[];
      });
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const groupedContent = useMemo(() => {
    if (!history) return {} as Record<string, HistoryContentQuery[]>;
    return history.contentQueries.reduce(
      (acc, q) => {
        const key = q.toolName || "Unknown";
        if (!acc[key]) acc[key] = [];
        acc[key].push(q);
        return acc;
      },
      {} as Record<string, HistoryContentQuery[]>
    );
  }, [history]);

  const groupedEntries = useMemo(
    () =>
      Object.entries(groupedContent) as [string, HistoryContentQuery[]][],
    [groupedContent]
  );

  async function onDelete(type: "competitor" | "content", id: string) {
    setDeleting(true);
    try {
      await api.deleteSaasHistory(type, id);
      toast("Deleted");
      setConfirmDelete(null);
      await load();
    } catch (e: any) {
      toast(e?.message || "Delete failed", "error");
    } finally {
      setDeleting(false);
    }
  }

  async function onClearAll() {
    setDeleting(true);
    try {
      await api.clearSaasHistory();
      toast("All history cleared");
      setConfirmClear(false);
      await load();
    } catch (e: any) {
      toast(e?.message || "Clear failed", "error");
    } finally {
      setDeleting(false);
    }
  }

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
    <>
      <Card className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <h2 className="text-sm font-semibold">Saved History</h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">
              {total} saved
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setConfirmClear(true)}
              className="text-red-600 hover:text-red-700 dark:text-red-400"
            >
              <Trash2 className="mr-1.5 h-3.5 w-3.5" />
              Clear all
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          {/* Competitor searches */}
          {history.competitorSearches.map((s) => {
            const isExpanded = expandedId === s._id;
            return (
              <div key={s._id} className="rounded-md border">
                <div className="flex items-center justify-between px-3 py-2">
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : s._id)}
                    className="flex-1 text-left min-w-0"
                  >
                    <p className="text-sm font-medium truncate">
                      Category: {s.category}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {s.competitors.length} results ·{" "}
                      {new Date(s.createdAt).toLocaleDateString()}
                    </p>
                  </button>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() =>
                        setConfirmDelete({
                          type: "competitor",
                          id: s._id,
                          label: `Category: ${s.category}`,
                        })
                      }
                      title="Delete"
                    >
                      <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setExpandedId(isExpanded ? null : s._id)}
                    >
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                      )}
                    </Button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-3 pb-3 space-y-2">
                    <div className="flex justify-end">
                      <CopyButton
                        text={s.competitors
                          .map(
                            (c) => `#${c.rank} ${c.name}\n${c.url}`
                          )
                          .join("\n\n")}
                        label="Copy all results"
                      />
                    </div>
                    {s.competitors.slice(0, 5).map((c, i) => (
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

          {/* Content queries — grouped by toolName */}
          {groupedEntries.map(([toolName, queries]) => (
            <div key={toolName} className="rounded-md border">
              <button
                onClick={() =>
                  setExpandedId(
                    expandedId === `tool-${toolName}`
                      ? null
                      : `tool-${toolName}`
                  )
                }
                className="w-full flex items-center justify-between px-3 py-2 text-left"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">
                    Tool: {toolName}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {queries.length} queries ·{" "}
                    {new Date(queries[0].createdAt).toLocaleDateString()}
                  </p>
                </div>
                {expandedId === `tool-${toolName}` ? (
                  <ChevronUp className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                )}
              </button>

              {expandedId === `tool-${toolName}` && (
                <div className="px-3 pb-3 space-y-2">
                  {queries.map((q) => (
                    <div key={q._id} className="rounded border p-2 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-medium line-clamp-1">
                            {q.query}
                          </p>
                          <p className="text-muted-foreground">
                            {q.results.length} results
                          </p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <CopyButton
                            text={q.results
                              .map(
                                (r) => `#${r.rank} ${r.name}\n${r.url}`
                              )
                              .join("\n\n")}
                            size="icon"
                          />
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                              setConfirmDelete({
                                type: "content",
                                id: q._id,
                                label: q.query,
                              })
                            }
                            title="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>

      <AlertDialog
        open={!!confirmDelete}
        onOpenChange={(v) => !v && setConfirmDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this search?</AlertDialogTitle>
            <AlertDialogDescription>
              {confirmDelete?.label} — this will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                confirmDelete &&
                onDelete(confirmDelete.type, confirmDelete.id)
              }
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={confirmClear} onOpenChange={setConfirmClear}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Clear all history?</AlertDialogTitle>
            <AlertDialogDescription>
              This will delete all saved category searches and content queries.
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={onClearAll}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? "Clearing..." : "Clear all"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
