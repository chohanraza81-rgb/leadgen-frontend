"use client";

import { useState, useMemo } from "react";
import { useLeads, LeadFilters } from "@/lib/use-leads";
import { Filters, FiltersState } from "./filters";
import { ScoreRing } from "./score-ring";
import { RatingStars } from "./rating-stars";
import { StatusBadge } from "./status-badge";
import { WebsiteBadge } from "./website-badge";
import { TableSkeleton } from "./table-skeleton";
import { EmptyState } from "./empty-state";
import { LeadActionsCell } from "./lead-actions-cell";
import { OutreachModal } from "./outreach-modal";
import { BulkEmailModal } from "./bulk-email-modal";
import { ExportButtons } from "./export-buttons";
import { Pagination } from "./pagination";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Trash2, Mail, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import type { Lead, LeadStatus } from "@/lib/types";
import { api } from "@/lib/api";
import { emitLeadsUpdated } from "@/lib/events";
import { toast } from "@/lib/toast";

const STATUS_OPTIONS: LeadStatus[] = [
  "New",
  "Messaged",
  "Replied",
  "Interested",
  "Client",
  "Not Interested",
];

const PAGE_SIZE = 50;

export function LeadsTable() {
  const [filters, setFilters] = useState<FiltersState>({
    hasPhone: false,
    noWebsite: false,
    ratingBelow4: false,
    hotOnly: false,
    status: "",
    q: "",
  });
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState("leadScore");
  const [order, setOrder] = useState<"asc" | "desc">("desc");
  const [outreachLead, setOutreachLead] = useState<Lead | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [bulkEmailOpen, setBulkEmailOpen] = useState(false);
  const [bulkBusy, setBulkBusy] = useState(false);

  const apiFilters: LeadFilters = {
    hasPhone: filters.hasPhone || undefined,
    noWebsite: filters.noWebsite || undefined,
    ratingBelow4: filters.ratingBelow4 || undefined,
    hotOnly: filters.hotOnly || undefined,
    status: filters.status || undefined,
    q: filters.q || undefined,
    page,
    limit: PAGE_SIZE,
    sort,
    order,
  };

  const { items, total, loading, error, reload } = useLeads(apiFilters);

  // Reset page on filter change
  function onFiltersChange(next: FiltersState) {
    setFilters(next);
    setPage(1);
    setSelectedIds(new Set());
  }

  function toggleSort(field: string) {
    if (sort === field) {
      setOrder(order === "asc" ? "desc" : "asc");
    } else {
      setSort(field);
      setOrder("desc");
    }
    setPage(1);
  }

  function SortIcon({ field }: { field: string }) {
    if (sort !== field)
      return <ArrowUpDown className="h-3 w-3 text-muted-foreground" />;
    return order === "asc" ? (
      <ArrowUp className="h-3 w-3" />
    ) : (
      <ArrowDown className="h-3 w-3" />
    );
  }

  const currentIds = useMemo(() => items.map((l) => l._id), [items]);
  const allSelected =
    currentIds.length > 0 && currentIds.every((id) => selectedIds.has(id));
  const someSelected =
    currentIds.some((id) => selectedIds.has(id)) && !allSelected;

  function toggleOne(id: string, checked: boolean) {
    const next = new Set(selectedIds);
    if (checked) next.add(id);
    else next.delete(id);
    setSelectedIds(next);
  }

  function toggleAll(checked: boolean) {
    const next = new Set(selectedIds);
    if (checked) currentIds.forEach((id) => next.add(id));
    else currentIds.forEach((id) => next.delete(id));
    setSelectedIds(next);
  }

  function clearSelection() {
    setSelectedIds(new Set());
  }

  async function onBulkDelete() {
    setBulkBusy(true);
    try {
      const ids = Array.from(selectedIds);
      const res = await api.bulkDeleteLeads(ids);
      toast(`${res.deleted} deleted`);
      clearSelection();
      setConfirmDeleteOpen(false);
      emitLeadsUpdated();
      reload();
    } catch (e: any) {
      toast(e?.message || "Delete failed", "error");
    } finally {
      setBulkBusy(false);
    }
  }

  async function onBulkStatus(status: LeadStatus) {
    setBulkBusy(true);
    try {
      const ids = Array.from(selectedIds);
      const res = await api.bulkUpdateStatus(ids, status);
      toast(`${res.modified} updated`);
      clearSelection();
      emitLeadsUpdated();
      reload();
    } catch (e: any) {
      toast(e?.message || "Status update failed", "error");
    } finally {
      setBulkBusy(false);
    }
  }

  const selectionCount = selectedIds.size;

  return (
    <Card className="p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">Leads</h2>
        <div className="flex items-center gap-2">
          <ExportButtons filters={apiFilters} />
          <span className="text-xs text-muted-foreground">
            {items.length} of {total}
          </span>
        </div>
      </div>

      <Filters value={filters} onChange={onFiltersChange} />

      {error && (
        <div className="rounded-md bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {selectionCount > 0 && (
        <div className="flex flex-wrap items-center gap-3 rounded-md border bg-muted/50 px-3 py-2">
          <span className="text-xs font-medium">
            {selectionCount} selected
          </span>
          <Select
            onValueChange={(v) => onBulkStatus(v as LeadStatus)}
            disabled={bulkBusy}
          >
            <SelectTrigger className="h-8 w-40 text-xs">
              <SelectValue placeholder="Change status" />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setBulkEmailOpen(true)}
            disabled={bulkBusy}
          >
            <Mail className="mr-2 h-3.5 w-3.5" />
            Send Email
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setConfirmDeleteOpen(true)}
            disabled={bulkBusy}
          >
            <Trash2 className="mr-2 h-3.5 w-3.5" />
            Delete selected
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={clearSelection}
            disabled={bulkBusy}
          >
            Clear
          </Button>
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
                <TableHead className="w-8">
                  <Checkbox
                    checked={
                      allSelected || (someSelected ? "indeterminate" : false)
                    }
                    onCheckedChange={(c) => toggleAll(!!c)}
                    aria-label="Select all"
                  />
                </TableHead>
                <TableHead>
                  <button
                    className="inline-flex items-center gap-1 hover:text-foreground"
                    onClick={() => toggleSort("name")}
                  >
                    Business
                    <SortIcon field="name" />
                  </button>
                </TableHead>
                <TableHead>Category</TableHead>
                <TableHead>
                  <button
                    className="inline-flex items-center gap-1 hover:text-foreground"
                    onClick={() => toggleSort("rating")}
                  >
                    Rating
                    <SortIcon field="rating" />
                  </button>
                </TableHead>
                <TableHead>
                  <button
                    className="inline-flex items-center gap-1 hover:text-foreground"
                    onClick={() => toggleSort("reviews")}
                  >
                    Reviews
                    <SortIcon field="reviews" />
                  </button>
                </TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Website</TableHead>
                <TableHead>
                  <button
                    className="inline-flex items-center gap-1 hover:text-foreground"
                    onClick={() => toggleSort("leadScore")}
                  >
                    Score
                    <SortIcon field="leadScore" />
                  </button>
                </TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((lead) => (
                <TableRow key={lead._id}>
                  <TableCell>
                    <Checkbox
                      checked={selectedIds.has(lead._id)}
                      onCheckedChange={(c) => toggleOne(lead._id, !!c)}
                      aria-label={`Select ${lead.name}`}
                    />
                  </TableCell>
                  <TableCell className="font-medium">
                    <div>{lead.name}</div>
                    <div className="text-[11px] text-muted-foreground">
                      {lead.city}, {lead.country}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">
                    {lead.category || "—"}
                  </TableCell>
                  <TableCell>
                    <RatingStars rating={lead.rating} />
                  </TableCell>
                  <TableCell className="text-sm">
                    {lead.reviews ?? "—"}
                  </TableCell>
                  <TableCell className="text-sm">
                    {lead.phone || "—"}
                  </TableCell>
                  <TableCell className="text-sm">
                    {lead.email ? (
                      <a
                        href={`mailto:${lead.email}`}
                        className="text-blue-600 hover:underline dark:text-blue-400"
                      >
                        {lead.email}
                      </a>
                    ) : (
                      "—"
                    )}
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
                    <LeadActionsCell
                      lead={lead}
                      onOutreach={(l) => setOutreachLead(l)}
                      onDeleted={() => {
                        setSelectedIds((prev) => {
                          const next = new Set(prev);
                          next.delete(lead._id);
                          return next;
                        });
                        reload();
                      }}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Pagination
        page={page}
        limit={PAGE_SIZE}
        total={total}
        onPageChange={setPage}
      />

      <OutreachModal
        lead={outreachLead}
        open={!!outreachLead}
        onOpenChange={(v) => !v && setOutreachLead(null)}
      />

      <BulkEmailModal
        leadIds={Array.from(selectedIds)}
        open={bulkEmailOpen}
        onOpenChange={setBulkEmailOpen}
        onSent={() => {
          clearSelection();
          reload();
        }}
      />

      <AlertDialog
        open={confirmDeleteOpen}
        onOpenChange={setConfirmDeleteOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete {selectionCount} lead{selectionCount === 1 ? "" : "s"}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the selected leads and their
              follow-ups. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={bulkBusy}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={onBulkDelete}
              disabled={bulkBusy}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {bulkBusy ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
