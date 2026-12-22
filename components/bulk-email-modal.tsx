"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import { toast } from "@/lib/toast";
import { emitLeadsUpdated } from "@/lib/events";
import { Loader2, Send, AlertTriangle } from "lucide-react";

export function BulkEmailModal({
  leadIds,
  open,
  onOpenChange,
  onSent,
}: {
  leadIds: string[];
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSent: () => void;
}) {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{
    sent: number;
    skipped: number;
    failedBatches: { from: number; to: number; error: string }[];
  } | null>(null);

  async function onSend() {
    if (!subject.trim() || !body.trim()) {
      toast("Subject and body required", "error");
      return;
    }
    setSending(true);
    setResult(null);
    try {
      const res = await api.sendBulkEmail({
        leadIds,
        subject: subject.trim(),
        htmlContent: body.replace(/\n/g, "<br/>"),
      });
      setResult({
        sent: res.sent,
        skipped: res.skipped,
        failedBatches: res.failedBatches,
      });
      if (res.sent > 0) {
        toast(`${res.sent} emails sent`);
        emitLeadsUpdated();
        onSent();
      }
      if (res.failedBatches.length > 0) {
        toast(
          `${res.failedBatches.length} batch(es) failed — check details`,
          "error"
        );
      }
    } catch (e: any) {
      toast(e?.message || "Send failed", "error");
    } finally {
      setSending(false);
    }
  }

  function closeAndReset() {
    onOpenChange(false);
    setSubject("");
    setBody("");
    setResult(null);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) closeAndReset();
        else onOpenChange(true);
      }}
    >
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Send Email to {leadIds.length} leads</DialogTitle>
        </DialogHeader>

        {!result ? (
          <div className="space-y-3">
            <Input
              placeholder="Subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              disabled={sending}
            />
            <Textarea
              placeholder="Message — use {{name}} to personalize each email"
              rows={8}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              disabled={sending}
            />
            <p className="text-[11px] text-muted-foreground">
              Each lead receives a separate personalized email. Only leads with
              an email address will receive it; others are skipped.
            </p>
            <Button
              onClick={onSend}
              disabled={sending}
              className="w-full"
            >
              {sending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sending
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Send to {leadIds.length} leads
                </>
              )}
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="rounded-md bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-400">
              Sent to {result.sent} lead{result.sent === 1 ? "" : "s"}.
              {result.skipped > 0 && (
                <> {result.skipped} skipped (no email).</>
              )}
            </div>

            {result.failedBatches.length > 0 && (
              <div className="rounded-md bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400 space-y-1">
                <div className="flex items-center gap-1 font-medium">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Some batches failed:
                </div>
                {result.failedBatches.map((fb, i) => (
                  <div key={i}>
                    Batch {fb.from + 1}–{fb.to}: {fb.error}
                  </div>
                ))}
              </div>
            )}

            <Button onClick={closeAndReset} className="w-full">
              Done
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
