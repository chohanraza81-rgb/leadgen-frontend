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
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import { toast } from "@/lib/toast";
import { emitLeadsUpdated } from "@/lib/events";
import { Loader2 } from "lucide-react";
import type { Lead } from "@/lib/types";

export function NoteModal({
  lead,
  open,
  onOpenChange,
}: {
  lead: Lead | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (lead) setNote(lead.note || "");
  }, [lead]);

  async function onSave() {
    if (!lead) return;
    setSaving(true);
    try {
      await api.patchLead(lead._id, { note: note.trim() || null });
      toast("Note saved");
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
          <DialogTitle>Note — {lead?.name}</DialogTitle>
        </DialogHeader>
        <Textarea
          placeholder="Add a note about this lead..."
          rows={6}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          disabled={saving}
        />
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
              "Save Note"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
