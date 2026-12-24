"use client";

import { Card } from "@/components/ui/card";
import { Search, Lightbulb } from "lucide-react";
import type { SeoContentItem } from "@/lib/types";

export function SeoContentList({ items }: { items: SeoContentItem[] }) {
  if (items.length === 0) {
    return (
      <Card className="p-6 text-center">
        <p className="text-sm font-medium">No SEO content yet</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Run full capture to generate patient search queries and content ideas.
        </p>
      </Card>
    );
  }

  return (
    <Card className="p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">SEO Content Strategy</h2>
        <span className="text-xs text-muted-foreground">
          {items.length} queries
        </span>
      </div>

      <div className="space-y-2">
        {items.map((item) => (
          <div key={item._id} className="rounded-md border p-3 space-y-1">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Search className="h-3.5 w-3.5 text-muted-foreground" />
              {item.query}
            </div>
            {item.intent && (
              <p className="text-xs text-muted-foreground">{item.intent}</p>
            )}
            {item.suggestedContent && (
              <div className="mt-1 flex items-start gap-1.5 rounded bg-muted px-2 py-1.5 text-xs">
                <Lightbulb className="h-3.5 w-3.5 shrink-0 text-amber-500 mt-0.5" />
                <span>{item.suggestedContent}</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}
