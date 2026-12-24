"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/lib/toast";
import { buildWhatsAppLink } from "@/lib/phone";
import { copyToClipboard } from "@/lib/clipboard";
import {
  MessageCircle,
  Copy,
  Check,
  Plus,
  Loader2,
} from "lucide-react";
import type { ReviewRequest } from "@/lib/types";

export function ReviewRequests({
  reviews,
  onAdd,
  onMarkSent,
  onMarkCompleted,
}: {
  reviews: ReviewRequest[];
  onAdd: (name: string, phone: string) => Promise<void>;
  onMarkSent: (id: string) => Promise<void>;
  onMarkCompleted: (id: string) => Promise<void>;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [adding, setAdding] = useState(false);

  async function onAddClick() {
    if (!name.trim() || !phone.trim()) {
      toast("Name and phone required", "error");
      return;
    }
    setAdding(true);
    try {
      await onAdd(name.trim(), phone.trim());
      setName("");
      setPhone("");
      toast("Review request added");
    } catch (e: any) {
      toast(e?.message || "Failed", "error");
    } finally {
      setAdding(false);
    }
  }

  async function onCopyLink(link: string | null) {
    if (!link) return;
    const ok = await copyToClipboard(link);
    toast(ok ? "Link copied" : "Copy failed", ok ? "success" : "error");
  }

  function onWhatsApp(req: ReviewRequest) {
    const message = `Hi ${req.patientName}, thank you for visiting. Please leave us a review: ${req.reviewLink}`;
    const link = buildWhatsAppLink(req.patientPhone, message);
    if (!link) {
      toast("Invalid phone number", "error");
      return;
    }
    window.open(link, "_blank");
  }

  return (
    <Card className="p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Review Requests</h2>
        <span className="text-xs text-muted-foreground">
          {reviews.length} total
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        <Input
          placeholder="Patient name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-40"
        />
        <Input
          placeholder="Patient phone (E.164 or local)"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="w-56"
        />
        <Button onClick={onAddClick} disabled={adding} size="sm">
          {adding ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Plus className="mr-2 h-4 w-4" />
          )}
          Add
        </Button>
      </div>

      {reviews.length === 0 ? (
        <p className="py-6 text-center text-xs text-muted-foreground">
          No review requests yet. Add a patient to send a review request.
        </p>
      ) : (
        <div className="space-y-2">
          {reviews.map((r) => (
            <div
              key={r._id}
              className="flex items-center justify-between rounded-md border px-3 py-2"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">{r.patientName}</p>
                <p className="text-[11px] text-muted-foreground">
                  {r.patientPhone} · {r.status}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onCopyLink(r.reviewLink)}
                  disabled={!r.reviewLink}
                  title="Copy review link"
                >
                  <Copy className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onWhatsApp(r)}
                  disabled={!r.patientPhone}
                  title="Send via WhatsApp"
                >
                  <MessageCircle className="h-4 w-4" />
                </Button>
                {r.status === "pending" && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onMarkSent(r._id)}
                    title="Mark sent"
                  >
                    <Check className="h-4 w-4" />
                  </Button>
                )}
                {r.status === "sent" && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onMarkCompleted(r._id)}
                    title="Mark reviewed"
                  >
                    <Check className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
