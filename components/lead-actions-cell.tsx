"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Copy,
  MessageCircle,
  MoreHorizontal,
  StickyNote,
  CalendarPlus,
} from "lucide-react";
import type { Lead, LeadStatus } from "@/lib/types";
import { buildWhatsAppLink } from "@/lib/phone";
import { copyToClipboard } from "@/lib/clipboard";
import { toast } from "@/lib/toast";
import { useLeadActions } from "@/lib/use-lead-actions";

export function LeadActionsCell({
  lead,
  onOutreach,
}: {
  lead: Lead;
  onOutreach: (lead: Lead) => void;
}) {
  const { updateStatus } = useLeadActions();

  async function onCopyPhone() {
    if (!lead.phone) return;
    const ok = await copyToClipboard(lead.phone);
    toast(ok ? "Phone copied" : "Copy failed", ok ? "success" : "error");
  }

  async function onQuickWhatsApp() {
    const link = buildWhatsAppLink(
      lead.phone,
      `Hello ${lead.name}, I noticed your business in ${lead.city}.`
    );
    if (!link) {
      toast("Lead has no valid phone", "error");
      return;
    }
    window.open(link, "_blank");
  }

  return (
    <div className="flex items-center justify-end gap-1">
      <Button
        variant="ghost"
        size="icon"
        onClick={onQuickWhatsApp}
        disabled={!lead.phone}
        title="Quick WhatsApp"
      >
        <MessageCircle className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={onCopyPhone}
        disabled={!lead.phone}
        title="Copy phone"
      >
        <Copy className="h-4 w-4" />
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" title="More">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem onClick={() => onOutreach(lead)}>
            <MessageCircle className="mr-2 h-4 w-4" />
            Outreach message
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => {
              const note = prompt("Note:", lead.note || "");
              if (note !== null) {
                import("@/lib/api").then(({ api }) =>
                  api.patchLead(lead._id, { note }).then(() => {
                    toast("Note saved");
                    window.dispatchEvent(new CustomEvent("leads:updated"));
                  })
                );
              }
            }}
          >
            <StickyNote className="mr-2 h-4 w-4" />
            Add note
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => {
              const date = prompt(
                "Follow-up date (YYYY-MM-DD):",
                lead.followUpDate
                  ? new Date(lead.followUpDate).toISOString().slice(0, 10)
                  : ""
              );
              if (date) {
                import("@/lib/api").then(({ api }) =>
                  api.addFollowUp(lead._id, { note: "", followUpDate: date }).then(() => {
                    toast("Follow-up set");
                    window.dispatchEvent(new CustomEvent("leads:updated"));
                  })
                );
              }
            }}
          >
            <CalendarPlus className="mr-2 h-4 w-4" />
            Set follow-up
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => updateStatus(lead._id, "Messaged")}
          >
            Mark as Messaged
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
