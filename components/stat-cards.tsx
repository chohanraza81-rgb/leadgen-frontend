"use client";

import { useStats } from "@/lib/use-stats";
import { StatsSkeleton } from "./stats-skeleton";
import { Card } from "@/components/ui/card";
import { Flame, MessageSquare, Users, Trophy, PhoneCall, Search } from "lucide-react";

const ITEMS = [
  { key: "totalLeads", label: "Total Leads", icon: Users },
  { key: "hotLeads", label: "Hot Leads", icon: Flame },
  { key: "contactedToday", label: "Contacted Today", icon: PhoneCall },
  { key: "replies", label: "Replies", icon: MessageSquare },
  { key: "clientsWon", label: "Clients Won", icon: Trophy },
  { key: "remainingSearches", label: "Remaining Searches", icon: Search },
] as const;

export function StatCards() {
  const { stats, loading, error } = useStats();

  if (loading) return <StatsSkeleton />;

  if (error) {
    return (
      <Card className="p-4 text-sm text-red-500">
        Failed to load stats: {error}
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
      {ITEMS.map((item) => {
        const Icon = item.icon;
        const value = stats ? (stats as any)[item.key] : null;
        return (
          <Card key={item.key} className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                {item.label}
              </span>
              <Icon className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="mt-2 text-2xl font-semibold tracking-tight">
              {value === null || value === undefined ? "—" : value}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
