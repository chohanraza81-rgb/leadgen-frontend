"use client";

import { useState } from "react";
import { useLeads, LeadFilters } from "@/lib/use-leads";
import { Filters, FiltersState } from "./filters";
import { ScoreRing } from "./score-ring";
import { RatingStars } from "./rating-stars";
import { StatusBadge } from "./status-badge";
import { WebsiteBadge } from "./website-badge";
import { TableSkeleton } from "./table-skeleton";
import { EmptyState } from "./empty-state";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Copy, MessageCircle, MoreHorizontal } from "lucide-react";

export function LeadsTable() {
  const [filters, setFilters] = useState<FiltersState>({
    hasPhone: false,
    noWebsite: false,
    ratingBelow4: false,
    hotOnly: false,
    status: "",
    q: "",
  });

  const apiFilters: LeadFilters = {
    hasPhone: filters.hasPhone || undefined,
    noWebsite: filters.noWebsite || undefined,
    ratingBelow4: filters.ratingBelow4 || undefined,
    hotOnly: filters.hotOnly || undefined,
    status: filters.status || undefined,
    q: filters.q || undefined,
  };

  const { items, total, loading, error } = useLeads(apiFilters);

  return (
    <Card className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Leads</h2>
        <span className="text-xs text-muted-foreground">{total} total</span>
      </div>

      <Filters value={filters} onChange={setFilters} />

      {error && (
        <div className="rounded-md bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {loading ? (
        <TableSkeleton />
      ) : items.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="rounded-md border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Business</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Reviews</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Website</TableHead>
                <TableHead>Score</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((lead) => (
                <TableRow key={lead._id}>
                  <TableCell className="font-medium">
                    <div>{lead.name}</div>
                    <div className="text-[11px] text-muted-foreground">
                      {lead.city}, {lead.country}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">{lead.category || "—"}</TableCell>
                  <TableCell>
                    <RatingStars rating={lead.rating} />
                  </TableCell>
                  <TableCell className="text-sm">
                    {lead.reviews ?? "—"}
                  </TableCell>
                  <TableCell className="text-sm">
                    {lead.phone || "—"}
                  </TableCell>
                  <TableCell>
                    <WebsiteBadge url={lead.website} />
                  </TableCell>
                  <TableCell>
                    <ScoreRing
                      score={lead.leadScore}
                      reasons={lead.scoreReasons}
                    />
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={lead.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        disabled
                        title="WhatsApp action comes in Step 4"
                      >
                        <MessageCircle className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        disabled={!lead.phone}
                        title={lead.phone ? "Copy number (Step 4)" : "No phone"}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        disabled
                        title="More actions (Step 4)"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </Card>
  );
}
