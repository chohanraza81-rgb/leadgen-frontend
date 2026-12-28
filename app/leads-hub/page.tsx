"use client";

import { useEffect, useState, useMemo } from "react";
import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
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
import { ScoreRing } from "@/components/score-ring";
import { RatingStars } from "@/components/rating-stars";
import { StatusBadge } from "@/components/status-badge";
import { WebsiteBadge } from "@/components/website-badge";
import { LeadActionsCell } from "@/components/lead-actions-cell";
import { OutreachModal } from "@/components/outreach-modal";
import { DownloadMenu } from "@/components/leads-hub/download-menu";
import { LeadDetailDrawer } from "@/components/leads-hub/lead-detail-drawer";
import {
  Trash2,
  Sparkles,
  History,
  RefreshCw,
  Search,
  LayoutGrid,
  List,
  Phone,
  Mail,
  MessageCircle,
} from "lucide-react";
import type { Lead, LeadStatus } from "@/lib/types";
import { api } from "@/lib/api";
import { emitLeadsUpdated, onLeadsUpdated } from "@/lib/events";
import { toast } from "@/lib/toast";
import { copyToClipboard } from "@/lib/clipboard";
import { buildWhatsAppLink, normalizePhoneE164 } from "@/lib/phone";

const STATUS_OPTIONS: LeadStatus[] = [
  "New",
  "Messaged",
  "Replied",
  "Interested",
  "Client",
  "Not Interested",
];

export default function LeadsHubPage() {
  const [newLeads, setNewLeads] = useState<Lead[]>([]);
  const [historyLeads, setHistoryLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [outreachLead, setOutreachLead] = useState<Lead | null>(null);
  const [drawerLead, setDrawerLead] = useState<Lead | null>(null);
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [view, setView] = useState<"cards" | "table">("cards");

  async function load() {
    setLoading(true);
    try {
      const [newRes, histRes] = await Promise.all([
        api.getNewLeads(100),
        api.getHistoryLeads(200),
      ]);
      setNewLeads(newRes.items);
      setHistoryLeads(histRes.items);
    } catch (e: any) {
      toast(e?.message || "Failed to load", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    return onLeadsUpdated(() => load());
  }, []);

  const filteredNew = useMemo(() => {
    let items = newLeads;
    if (search) {
      const q = search.toLowerCase();
      items = items.filter(
        (l) =>
          l.name.toLowerCase().includes(q) ||
          (l.category || "").toLowerCase().includes(q) ||
          (l.phone || "").toLowerCase().includes(q) ||
          (l.email || "").toLowerCase().includes(q)
      );
    }
    return items;
  }, [newLeads, search]);

  const filteredHistory = useMemo(() => {
    let items = historyLeads;
    if (statusFilter) {
      items = items.filter((l) => l.status === statusFilter);
    }
    if (search) {
      const q = search.toLowerCase();
      items = items.filter(
        (l) =>
          l.name.toLowerCase().includes(q) ||
          (l.category || "").toLowerCase().includes(q) ||
          (l.phone || "").toLowerCase().includes(q) ||
          (l.email || "").toLowerCase().includes(q)
      );
    }
    return items;
  }, [historyLeads, statusFilter, search]);

  function toggleOne(id: string, checked: boolean) {
    const next = new Set(selectedIds);
    if (checked) next.add(id);
    else next.delete(id);
    setSelectedIds(next);
  }

  function toggleAll(ids: string[], checked: boolean) {
    const next = new Set(selectedIds);
    if (checked) ids.forEach((id) => next.add(id));
    else ids.forEach((id) => next.delete(id));
    setSelectedIds(next);
  }

  async function onBulkDelete() {
    setBusy(true);
    try {
      const ids = Array.from(selectedIds);
      const res = await api.bulkDeleteLeads(ids);
      toast(`${res.deleted} deleted`);
      setSelectedIds(new Set());
      setConfirmDelete(false);
      emitLeadsUpdated();
      load();
    } catch (e: any) {
      toast(e?.message || "Delete failed", "error");
    } finally {
      setBusy(false);
    }
  }

  async function onBulkStatus(status: LeadStatus) {
    setBusy(true);
    try {
      const ids = Array.from(selectedIds);
      const res = await api.bulkUpdateStatus(ids, status);
      toast(`${res.modified} updated`);
      setSelectedIds(new Set());
      emitLeadsUpdated();
      load();
    } catch (e: any) {
      toast(e?.message || "Status update failed", "error");
    } finally {
      setBusy(false);
    }
  }

  const selectionCount = selectedIds.size;
  const allVisibleIds = [...filteredNew, ...filteredHistory].map((l) => l._id);
  const allSelected =
    allVisibleIds.length > 0 &&
    allVisibleIds.every((id) => selectedIds.has(id));

  // Status counts
  const counts = useMemo(() => {
    const c: Record<string, number> = { New: newLeads.length };
    STATUS_OPTIONS.filter((s) => s !== "New").forEach((s) => {
      c[s] = historyLeads.filter((l) => l.status === s).length;
    });
    c.History = historyLeads.length;
    c.Total = newLeads.length + historyLeads.length;
    return c;
  }, [newLeads, historyLeads]);

  return (
    <AppShell title="Leads Hub">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold">Leads Hub</h2>
          <p className="text-xs text-muted-foreground">
            New leads at top · history saved until deleted
          </p>
        </div>
        <div className="flex items-center gap-2">
          <DownloadMenu
            leads={[...filteredNew, ...filteredHistory]}
            filters={{
              status: statusFilter || undefined,
              q: search || undefined,
            }}
          />
          <Button variant="outline" size="sm" onClick={load} disabled={loading}>
            <RefreshCw className="mr-2 h-3.5 w-3.5" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Top bar */}
      <Card className="p-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              placeholder="Search name, category, phone, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8"
            />
          </div>
          <Select
            value={statusFilter || "all"}
            onValueChange={(v) => setStatusFilter(v === "all" ? "" : v)}
          >
            <SelectTrigger className="w-40">
              <SelectValue placeholder="History status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All history</SelectItem>
              {STATUS_OPTIONS.filter((s) => s !== "New").map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex items-center gap-1 rounded-md border p-1">
            <Button
              variant={view === "cards" ? "default" : "ghost"}
              size="sm"
              onClick={() => setView("cards")}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant={view === "table" ? "default" : "ghost"}
              size="sm"
              onClick={() => setView("table")}
            >
              <List className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </Card>

      {/* Selection toolbar */}
      {selectionCount > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-md border bg-muted/50 px-3 py-2">
          <span className="text-xs font-medium">
            {selectionCount} selected
          </span>
          <Select
            onValueChange={(v) => onBulkStatus(v as LeadStatus)}
            disabled={busy}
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
            variant="destructive"
            size="sm"
            onClick={() => setConfirmDelete(true)}
            disabled={busy}
          >
            <Trash2 className="mr-2 h-3.5 w-3.5" />
            Delete
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSelectedIds(new Set())}
            disabled={busy}
          >
            Clear
          </Button>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[200px_1fr]">
        {/* Left rail — status counts */}
        <Card className="p-3 h-fit space-y-1">
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground mb-2">
            Status
          </p>
          <RailItem
            label="New Leads"
            count={counts.New}
            active={!statusFilter}
            icon={<Sparkles className="h-3.5 w-3.5 text-emerald-500" />}
            onClick={() => {
              setStatusFilter("");
              document
                .getElementById("new-leads-section")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
          />
          <div className="my-2 border-t" />
          {STATUS_OPTIONS.filter((s) => s !== "New").map((s) => (
            <RailItem
              key={s}
              label={s}
              count={counts[s] || 0}
              active={statusFilter === s}
              onClick={() => setStatusFilter(s)}
            />
          ))}
          <RailItem
            label="All History"
            count={counts.History}
            active={!statusFilter}
            icon={<History className="h-3.5 w-3.5 text-muted-foreground" />}
            onClick={() => setStatusFilter("")}
          />
          <div className="my-2 border-t" />
          <RailItem
            label="Total"
            count={counts.Total}
            active={false}
            onClick={() => {}}
          />
        </Card>

        {/* Main content */}
        <div className="space-y-4">
          {/* New Leads section */}
          <div id="new-leads-section" className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-emerald-500" />
                <h2 className="text-sm font-semibold">New Leads</h2>
                <span className="text-xs text-muted-foreground">
                  ({filteredNew.length})
                </span>
              </div>
              {filteredNew.length > 0 && (
                <Checkbox
                  checked={
                    filteredNew.length > 0 &&
                    filteredNew.every((l) => selectedIds.has(l._id))
                  }
                  onCheckedChange={(c) =>
                    toggleAll(
                      filteredNew.map((l) => l._id),
                      !!c
                    )
                  }
                />
              )}
            </div>

            {loading ? (
              <div className="grid gap-3 md:grid-cols-2">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="h-40 rounded-lg bg-muted animate-pulse"
                  />
                ))}
              </div>
            ) : filteredNew.length === 0 ? (
              <Card className="p-8 text-center">
                <Sparkles className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
                <p className="text-sm font-medium">No new leads</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Run a search from the dashboard to discover new businesses.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  onClick={() => (window.location.href = "/dashboard")}
                >
                  Go to Dashboard
                </Button>
              </Card>
            ) : view === "cards" ? (
              <div className="grid gap-3 md:grid-cols-2">
                {filteredNew.map((lead) => (
                  <LeadCard
                    key={lead._id}
                    lead={lead}
                    selected={selectedIds.has(lead._id)}
                    onSelect={(c) => toggleOne(lead._id, c)}
                    onOutreach={() => setOutreachLead(lead)}
                    onOpen={() => setDrawerLead(lead)}
                    onDeleted={() => load()}
                  />
                ))}
              </div>
            ) : (
              <LeadTable
                leads={filteredNew}
                selectedIds={selectedIds}
                onToggle={toggleOne}
                onOutreach={(l) => setOutreachLead(l)}
                onOpen={(l) => setDrawerLead(l)}
                onDeleted={() => load()}
              />
            )}
          </div>

          {/* History section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="h-4 w-4 text-muted-foreground" />
                <h2 className="text-sm font-semibold">History</h2>
                <span className="text-xs text-muted-foreground">
                  ({filteredHistory.length})
                </span>
              </div>
            </div>

            {filteredHistory.length === 0 ? (
              <Card className="p-6 text-center">
                <p className="text-xs text-muted-foreground">
                  {statusFilter
                    ? `No leads with status "${statusFilter}"`
                    : "No history yet. Leads move here once you change their status."}
                </p>
              </Card>
            ) : (
              <LeadTable
                leads={filteredHistory}
                selectedIds={selectedIds}
                onToggle={toggleOne}
                onOutreach={(l) => setOutreachLead(l)}
                onOpen={(l) => setDrawerLead(l)}
                onDeleted={() => load()}
              />
            )}
          </div>
        </div>
      </div>

      <OutreachModal
        lead={outreachLead}
        open={!!outreachLead}
        onOpenChange={(v) => !v && setOutreachLead(null)}
      />

      <LeadDetailDrawer
        lead={drawerLead}
        open={!!drawerLead}
        onOpenChange={(v) => !v && setDrawerLead(null)}
      />

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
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
            <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={onBulkDelete}
              disabled={busy}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {busy ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  );
}

/* ===== Helper components ===== */

function RailItem({
  label,
  count,
  active,
  icon,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  icon?: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center justify-between rounded-md px-2 py-1.5 text-xs transition-colors ${
        active ? "bg-accent font-medium" : "hover:bg-accent/50"
      }`}
    >
      <span className="flex items-center gap-1.5">
        {icon}
        {label}
      </span>
      <span className="text-muted-foreground">{count}</span>
    </button>
  );
}

function LeadCard({
  lead,
  selected,
  onSelect,
  onOutreach,
  onOpen,
  onDeleted,
}: {
  lead: Lead;
  selected: boolean;
  onSelect: (c: boolean) => void;
  onOutreach: () => void;
  onOpen: () => void;
  onDeleted: () => void;
}) {
  function onCopyPhone() {
    if (!lead.phone) return;
    copyToClipboard(lead.phone).then((ok) =>
      toast(ok ? "Phone copied" : "Copy failed", ok ? "success" : "error")
    );
  }

  function onQuickWhatsApp() {
    const e164 = normalizePhoneE164(lead.phone);
    if (!e164) return toast("No valid phone", "error");
    const link = buildWhatsAppLink(
      lead.phone,
      `Hello ${lead.name}, I noticed your business in ${lead.city}.`
    );
    if (link) window.open(link, "_blank");
  }

  return (
    <Card
      className={`p-4 space-y-3 transition-all hover:shadow-lg ${
        selected ? "ring-2 ring-primary" : ""
      }`}
    >
      <div className="flex items-start gap-3">
        <Checkbox
          checked={selected}
          onCheckedChange={(c) => onSelect(!!c)}
        />
        <button
          onClick={onOpen}
          className="flex items-start gap-3 flex-1 min-w-0 text-left"
        >
          <ScoreRing score={lead.leadScore} reasons={lead.scoreReasons} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold truncate">{lead.name}</p>
              <span className="text-[9px] uppercase tracking-wide px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0">
                New
              </span>
            </div>
            <p className="text-xs text-muted-foreground truncate">
              {lead.category || "—"} · {lead.city}
            </p>
            <div className="mt-1 flex items-center gap-2">
              <RatingStars rating={lead.rating} />
              <span className="text-[11px] text-muted-foreground">
                ({lead.reviews ?? 0})
              </span>
            </div>
          </div>
        </button>
      </div>

      {lead.phone && (
        <div className="flex items-center gap-2 text-xs">
          <Phone className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="truncate">{lead.phone}</span>
          <button
            onClick={onCopyPhone}
            className="text-muted-foreground hover:text-foreground"
            title="Copy"
          >
            <Mail className="h-3 w-3" />
          </button>
        </div>
      )}
      {lead.email && (
        <div className="flex items-center gap-2 text-xs">
          <Mail className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="truncate">{lead.email}</span>
        </div>
      )}

      <div className="flex items-center justify-between pt-1 border-t">
        <StatusBadge status={lead.status} />
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={onQuickWhatsApp}
            disabled={!lead.phone}
          >
            <MessageCircle className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="sm" onClick={onOutreach}>
            Outreach
          </Button>
          <LeadActionsCell
            lead={lead}
            onOutreach={onOutreach}
            onDeleted={onDeleted}
          />
        </div>
      </div>
    </Card>
  );
}

function LeadTable({
  leads,
  selectedIds,
  onToggle,
  onOutreach,
  onOpen,
  onDeleted,
}: {
  leads: Lead[];
  selectedIds: Set<string>;
  onToggle: (id: string, c: boolean) => void;
  onOutreach: (l: Lead) => void;
  onOpen: (l: Lead) => void;
  onDeleted: () => void;
}) {
  return (
    <div className="rounded-md border overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-8"></TableHead>
            <TableHead>Business</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Rating</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Score</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {leads.map((lead) => (
            <TableRow key={lead._id} className="cursor-pointer">
              <TableCell>
                <Checkbox
                  checked={selectedIds.has(lead._id)}
                  onCheckedChange={(c) => onToggle(lead._id, !!c)}
                />
              </TableCell>
              <TableCell className="font-medium" onClick={() => onOpen(lead)}>
                <div>{lead.name}</div>
                <div className="text-[11px] text-muted-foreground">
                  {lead.city}, {lead.country}
                </div>
              </TableCell>
              <TableCell className="text-sm">{lead.category || "—"}</TableCell>
              <TableCell>
                <RatingStars rating={lead.rating} />
              </TableCell>
              <TableCell className="text-sm">{lead.phone || "—"}</TableCell>
              <TableCell className="text-sm max-w-[200px] truncate">
                {lead.email || "—"}
              </TableCell>
              <TableCell>
                <ScoreRing score={lead.leadScore} reasons={lead.scoreReasons} />
              </TableCell>
              <TableCell>
                <StatusBadge status={lead.status} />
              </TableCell>
              <TableCell className="text-right">
                <LeadActionsCell
                  lead={lead}
                  onOutreach={onOutreach}
                  onDeleted={onDeleted}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
