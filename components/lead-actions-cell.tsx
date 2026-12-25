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
  Copy,
  MessageCircle,
  MoreHorizontal,
  StickyNote,
  CalendarPlus,
  Trash2,
} from "lucide-react";
import type { Lead } from "@/lib/types";
import { normalizePhoneE164, buildWhatsAppLink } from "@/lib/phone";
import { copyToClipboard } from "@/lib/clipboard";
import { toast } from "@/lib/toast";
import { api } from "@/lib/api";
import { emitLeadsUpdated } from "@/lib/events";
import { NoteModal } from "./note-modal";
import { FollowUpDateModal } from "./followup-date-modal";
import { StatusDropdown } from "./status-dropdown";

export function LeadActionsCell({
  lead,
  onOutreach,
  onDeleted,
}: {
  lead: Lead;
  onOutreach: (lead: Lead) => void;
  onDeleted?: () => void;
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [followUpOpen, setFollowUpOpen] = useState(false);

  async function onCopyPhone() {
    if (!lead.phone) return;
    const ok = await copyToClipboard(lead.phone);
    toast(ok ? "Phone copied" : "Copy failed", ok ? "success" : "error");
  }

  async function onCopyEmail() {
    if (!lead.email) return;
    const ok = await copyToClipboard(lead.email);
    toast(ok ? "Email copied" : "Copy failed", ok ? "success" : "error");
  }

  async function onQuickWhatsApp() {
    const e164 = normalizePhoneE164(lead.phone);
    if (!e164) {
      toast("Lead has no valid phone number", "error");
      return;
    }
    const link = buildWhatsAppLink(
      lead.phone,
      `Hello ${lead.name}, I noticed your business in ${lead.city}.`
    );
    if (!link) {
      toast("Could not build WhatsApp link", "error");
      return;
    }
    window.open(link, "_blank");
  }

  async function onDelete() {
    setDeleting(true);
    try {
      await api.deleteLead(lead._id);
      toast("Lead deleted");
      setConfirmOpen(false);
      emitLeadsUpdated();
      onDeleted?.();
    } catch (e: any) {
      toast(e?.message || "Delete failed", "error");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <div className="flex items-center justify-end gap-1">
        <StatusDropdown
          leadId={lead._id}
          current={lead.status}
          onChanged={onDeleted}
        />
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
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuItem onClick={() => onOutreach(lead)}>
              <MessageCircle className="mr-2 h-4 w-4" />
              Outreach message
            </DropdownMenuItem>
            {lead.email && (
              <DropdownMenuItem onClick={onCopyEmail}>
                <Copy className="mr-2 h-4 w-4" />
                Copy email
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={() => setNoteOpen(true)}>
              <StickyNote className="mr-2 h-4 w-4" />
              {lead.note ? "Edit note" : "Add note"}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setFollowUpOpen(true)}>
              <CalendarPlus className="mr-2 h-4 w-4" />
              Set follow-up
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => setConfirmOpen(true)}
              className="text-red-600 focus:text-red-600 dark:text-red-400"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <NoteModal lead={lead} open={noteOpen} onOpenChange={setNoteOpen} />
      <FollowUpDateModal
        lead={lead}
        open={followUpOpen}
        onOpenChange={setFollowUpOpen}
      />

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete lead?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete {lead.name} and its follow-ups. This
              action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={onDelete}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
