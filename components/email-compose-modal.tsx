"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { api } from "@/lib/api";
import { toast } from "@/lib/toast";
import { emitLeadsUpdated } from "@/lib/events";
import { Loader2, Send } from "lucide-react";
import type { Lead } from "@/lib/types";

export function EmailComposeModal({
  lead,
  open,
  onOpenChange,
  onSent,
}: {
  lead: Lead | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSent?: () => void;
}) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selectedLeadId, setSelectedLeadId] = useState<string>("");
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!open) return;
    api
      .getLeads({ limit: 200 })
      .then((res) => setLeads(res.items))
      .catch(() => {});
  }, [open]);

  useEffect(() => {
    if (lead) {
      setSelectedLeadId(lead._id);
      setTo(lead.email || "");
      setSubject(`Regarding ${lead.name}`);
      setBody("");
    }
  }, [lead]);

  function onSelectLead(id: string) {
    setSelectedLeadId(id);
    const l = leads.find((x) => x._id === id);
    if (l) {
      setTo(l.email || "");
      setSubject(`Regarding ${l.name}`);
    }
  }

  async function onSend() {
    if (!to.trim() || !subject.trim() || !body.trim()) {
      toast("To, subject, body required", "error");
      return;
    }
    setSending(true);
    try {
      await api.sendEmail({
        to: to.trim(),
        subject: subject.trim(),
        htmlContent: body.replace(/\n/g, "<br/>"),
      });
      toast("Email sent");
      emitLeadsUpdated();
      onSent?.();
      onOpenChange(false);
    } catch (e: any) {
      toast(e?.message || "Send failed", "error");
    } finally {
      setSending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Send Email</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium">Select lead (optional)</label>
            <Select value={selectedLeadId} onValueChange={onSelectLead}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a lead to prefill..." />
              </SelectTrigger>
              <SelectContent>
                {leads
                  .filter((l) => l.email)
                  .map((l) => (
                    <SelectItem key={l._id} value={l._id}>
                      {l.name} — {l.email}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-xs font-medium">To</label>
            <Input
              type="email"
              placeholder="email@example.com"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              disabled={sending}
            />
          </div>
          <div>
            <label className="text-xs font-medium">Subject</label>
            <Input
              placeholder="Subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              disabled={sending}
            />
          </div>
          <div>
            <label className="text-xs font-medium">Message</label>
            <Textarea
              placeholder="Message body..."
              rows={6}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              disabled={sending}
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={sending}
          >
            Cancel
          </Button>
          <Button onClick={onSend} disabled={sending}>
            {sending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Sending
              </>
            ) : (
              <>
                <Send className="mr-2 h-4 w-4" />
                Send
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
