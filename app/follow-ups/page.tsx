"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { toast } from "@/lib/toast";
import { buildWhatsAppLink } from "@/lib/phone";
import { SnoozeMenu } from "@/components/snooze-menu";
import { MessageCircle, Check } from "lucide-react";
import type { Lead } from "@/lib/types";

export default function FollowUpsPage() {
  const [items, setItems] = useState<{ followUp: any; lead: Lead }[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const res = await api.getFollowUpsToday();
      setItems(res.items);
    } catch (e: any) {
      toast(e?.message || "Failed to load follow-ups", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function markDone(id: string) {
    await api.markFollowUpDone(id);
    toast("Marked done");
    load();
  }

  function openWhatsApp(lead: Lead, note: string) {
    const link = buildWhatsAppLink(
      lead.phone,
      note || `Hello ${lead.name}, following up on my previous message.`
    );
    if (!link) {
      toast("Lead has no valid phone", "error");
      return;
    }
    window.open(link, "_blank");
  }

  return (
    <AppShell title="Follow-ups">
      <Card className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Due Today</h2>
          <span className="text-xs text-muted-foreground">
            {items.length} items
          </span>
        </div>

        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-14 rounded-md bg-muted animate-pulse"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No follow-ups due today.
          </p>
        ) : (
          <div className="space-y-2">
            {items.map(({ followUp, lead }) => (
              <div
                key={followUp._id}
                className="flex items-center justify-between rounded-md border px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{lead.name}</p>
                  <p className="text-[11px] text-muted-foreground truncate">
                    {followUp.note || "No note"} —{" "}
                    {new Date(followUp.followUpDate).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <SnoozeMenu followUpId={followUp._id} onSnoozed={load} />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => openWhatsApp(lead, followUp.note)}
                    disabled={!lead.phone}
                    title="Open WhatsApp"
                  >
                    <MessageCircle className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => markDone(followUp._id)}
                    title="Mark done"
                  >
                    <Check className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </AppShell>
  );
}
