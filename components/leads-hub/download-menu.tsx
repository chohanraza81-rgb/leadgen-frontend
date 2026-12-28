"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Download,
  FileText,
  FileSpreadsheet,
  FileCode,
  FileJson,
  Copy,
  Mail,
} from "lucide-react";
import { toast } from "@/lib/toast";
import { copyToClipboard } from "@/lib/clipboard";
import type { Lead } from "@/lib/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export function DownloadMenu({
  leads,
  filters,
}: {
  leads: Lead[];
  filters?: Record<string, any>;
}) {
  function buildQuery(format: string) {
    const qs = new URLSearchParams();
    qs.set("format", format);
    if (filters) {
      Object.entries(filters).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== "") qs.set(k, String(v));
      });
    }
    return qs.toString();
  }

  function onDownload(format: "csv" | "excel" | "markdown" | "json") {
    window.open(`${API_URL}/api/export?${buildQuery(format)}`, "_blank");
  }

  async function onCopyPhones() {
    const phones = leads.map((l) => l.phone).filter(Boolean).join("\n");
    if (!phones) return toast("No phones to copy", "error");
    const ok = await copyToClipboard(phones);
    toast(
      ok ? `${leads.length} phones copied` : "Copy failed",
      ok ? "success" : "error"
    );
  }

  async function onCopyEmails() {
    const emails = leads.map((l) => l.email).filter(Boolean).join("\n");
    if (!emails) return toast("No emails to copy", "error");
    const ok = await copyToClipboard(emails);
    toast(
      ok ? `${leads.length} emails copied` : "Copy failed",
      ok ? "success" : "error"
    );
  }

  async function onCopyMarkdown() {
    const md = leads
      .map((l) => {
        const lines = [`## ${l.name}`];
        if (l.category) lines.push(`- **Category:** ${l.category}`);
        if (l.phone) lines.push(`- **Phone:** ${l.phone}`);
        if (l.email) lines.push(`- **Email:** ${l.email}`);
        if (l.website) lines.push(`- **Website:** ${l.website}`);
        lines.push(`- **Score:** ${l.leadScore}`);
        lines.push(`- **Status:** ${l.status}`);
        return lines.join("\n");
      })
      .join("\n\n---\n\n");
    const ok = await copyToClipboard(md);
    toast(ok ? "Markdown copied" : "Copy failed", ok ? "success" : "error");
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm">
          <Download className="mr-2 h-3.5 w-3.5" />
          Download
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={() => onDownload("csv")}>
          <FileText className="mr-2 h-4 w-4" />
          CSV
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onDownload("excel")}>
          <FileSpreadsheet className="mr-2 h-4 w-4" />
          Excel
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onDownload("markdown")}>
          <FileCode className="mr-2 h-4 w-4" />
          Markdown
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onDownload("json")}>
          <FileJson className="mr-2 h-4 w-4" />
          JSON
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onCopyMarkdown}>
          <Copy className="mr-2 h-4 w-4" />
          Copy Markdown
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onCopyPhones}>
          <Copy className="mr-2 h-4 w-4" />
          Copy Phones
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onCopyEmails}>
          <Mail className="mr-2 h-4 w-4" />
          Copy Emails
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
