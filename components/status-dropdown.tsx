"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { api } from "@/lib/api";
import { emitLeadsUpdated } from "@/lib/events";
import { toast } from "@/lib/toast";
import type { LeadStatus } from "@/lib/types";

const STATUSES: LeadStatus[] = [
  "New",
  "Messaged",
  "Replied",
  "Interested",
  "Client",
  "Not Interested",
];

export function StatusDropdown({
  leadId,
  current,
  onChanged,
}: {
  leadId: string;
  current: LeadStatus;
  onChanged?: () => void;
}) {
  async function onChange(status: LeadStatus) {
    try {
      await api.patchLead(leadId, { status });
      toast(`Status: ${status}`);
      emitLeadsUpdated();
      onChanged?.();
    } catch (e: any) {
      toast(e?.message || "Failed", "error");
    }
  }

  return (
    <Select value={current} onValueChange={(v) => onChange(v as LeadStatus)}>
      <SelectTrigger className="h-7 w-32 text-xs">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {STATUSES.map((s) => (
          <SelectItem key={s} value={s}>
            {s}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
