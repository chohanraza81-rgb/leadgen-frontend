"use client";

import { Button } from "@/components/ui/button";
import { Download, Copy, Mail } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "@/lib/toast";
import { copyToClipboard } from "@/lib/clipboard";
import type { LeadFilters } from "@/lib/use-leads";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export function ExportButtons({ filters }: { filters: LeadFilters }) {
  function buildQuery(format: string) {
    const qs = new URLSearchParams();
    qs.set("format", format);
    Object.entries(filters as any).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "")
        qs.set(k, String(v));
    });
    return qs.toString();
  }

  async function onCsv() {
    window.open(`${API_URL}/api/export?${buildQuery("csv")}`, "_blank");
  }
  async function onExcel() {
    window.open(`${API_URL}/api/export?${buildQuery("excel")}`, "_blank");
  }
  async function onCopyPhones() {
    try {
      const res = await api.getLeads({ ...(filters as any), limit: 2000 });
      const phones = res.items
        .map((l) => l.phone)
        .filter(Boolean)
        .join("\n");
      if (!phones) return toast("No phones to copy", "error");
      const ok = await copyToClipboard(phones);
      toast(
        ok ? `${res.items.length} phones copied` : "Copy failed",
        ok ? "success" : "error"
      );
    } catch (e: any) {
      toast(e?.message || "Failed", "error");
    }
  }
  async function onCopyEmails() {
    try {
      const res = await api.getLeads({ ...(filters as any), limit: 2000 });
      const emails = res.items
        .map((l) => l.email)
        .filter(Boolean)
        .join("\n");
      if (!emails) return toast("No emails to copy", "error");
      const ok = await copyToClipboard(emails);
      toast(
        ok ? `${res.items.length} emails copied` : "Copy failed",
        ok ? "success" : "error"
      );
    } catch (e: any) {
      toast(e?.message || "Failed", "error");
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Button variant="outline" size="sm" onClick={onCsv}>
        <Download className="mr-2 h-4 w-4" />
        CSV
      </Button>
      <Button variant="outline" size="sm" onClick={onExcel}>
        <Download className="mr-2 h-4 w-4" />
        Excel
      </Button>
      <Button variant="outline" size="sm" onClick={onCopyPhones}>
        <Copy className="mr-2 h-4 w-4" />
        Copy phones
      </Button>
      <Button variant="outline" size="sm" onClick={onCopyEmails}>
        <Mail className="mr-2 h-4 w-4" />
        Copy emails
      </Button>
    </div>
  );
}
