"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { api } from "@/lib/api";
import type { Lead } from "@/lib/types";

export function LeadSelector({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (leadId: string) => void;
}) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getLeads({ limit: 200 })
      .then((res) => setLeads(res.items))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <Card className="p-4 space-y-2">
      <p className="text-sm font-medium">Select a lead (clinic / business)</p>
      <p className="text-xs text-muted-foreground">
        Choose which business to run patient capture for.
      </p>
      <Select value={value || ""} onValueChange={onChange}>
        <SelectTrigger className="w-full md:w-96">
          <SelectValue
            placeholder={loading ? "Loading leads..." : "Select lead"}
          />
        </SelectTrigger>
        <SelectContent>
          {leads.map((lead) => (
            <SelectItem key={lead._id} value={lead._id}>
              {lead.name} — {lead.city}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Card>
  );
}
