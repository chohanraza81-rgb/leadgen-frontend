"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Clock } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "@/lib/toast";

export function SnoozeMenu({
  followUpId,
  onSnoozed,
}: {
  followUpId: string;
  onSnoozed?: () => void;
}) {
  async function snooze(days: number) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    const dateStr = date.toISOString().slice(0, 10);
    try {
      await api.patchFollowUp(followUpId, { followUpDate: dateStr });
      toast(`Snoozed ${days} day${days === 1 ? "" : "s"}`);
      onSnoozed?.();
    } catch (e: any) {
      toast(e?.message || "Snooze failed", "error");
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" title="Snooze">
          <Clock className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => snooze(1)}>
          Snooze 1 day
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => snooze(3)}>
          Snooze 3 days
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => snooze(7)}>
          Snooze 1 week
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
