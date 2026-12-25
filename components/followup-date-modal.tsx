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
import { api } from "@/lib/api";
import { toast } from "@/lib/toast";
import { emitLeadsUpdated } from "@/lib/events";
import { Loader2 } from "lucide-react";
import type { Lead } from "@/lib/types";

export function FollowUpDateModal({
  lead,
  open,
  onOpenChange,
}: {
  lead: Lead | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const [date, setDate] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (lead) {
      const existing = lead.followUpDate
        ? new Date(lead.followUpDate).toISOString().slice(0, 10)
        : "";
      setDate(existing);
      setNote("");
    }
  }, [lead]);

  async function onSave() {
    if (!lead || !date) {
      toast("Date is required", "error");
      return;
    }
    setSaving(true);
    try {
      await api.addFollowUp(lead._id, {
        note: note.trim(),
        followUpDate: date,
      });
      toast("Follow-up set");
      emitLeadsUpdated();
      onOpenChange(false);
    } catch (e: any) {
      toast(e?.message || "Failed", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Follow-up — {lead?.name}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium">Follow-up date</label>
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              disabled={saving}
            />
          </div>
          <div>
            <label className="text-xs font-medium">Note (optional)</label>
            <Textarea
              placeholder="What to follow up about..."
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              disabled={saving}
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={saving}
          >
            Cancel
          </Button>
          <Button onClick={onSave} disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving
              </>
            ) : (
              "Set Follow-up"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
