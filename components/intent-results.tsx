"use client";

import { useState, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  ExternalLink,
  Calendar,
  Globe,
  Building2,
  MapPin,
  Briefcase,
  BadgeCheck,
} from "lucide-react";
import type { CustomerLead } from "@/lib/types";

export function IntentResults({ items }: { items: CustomerLead[] }) {
  const [directOnly, setDirectOnly] = useState(false);

  const filtered = useMemo(
    () => (directOnly ? items.filter((i) => i.isDirectEmployer) : items),
    [items, directOnly]
  );

  if (items.length === 0) {
    return (
      <Card className="p-6 text-center">
        <p className="text-sm font-medium">No posts yet</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Run a customer intent search to see public posts and hiring signals.
        </p>
      </Card>
    );
  }

  const directCount = items.filter((i) => i.isDirectEmployer).length;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">Posts & Hiring Signals</h2>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-xs">
            <Checkbox
              checked={directOnly}
              onCheckedChange={(c) => setDirectOnly(!!c)}
            />
            Direct Employer only ({directCount})
          </label>
          <span className="text-xs text-muted-foreground">
            {filtered.length} shown
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="p-6 text-center">
          <p className="text-xs text-muted-foreground">
            No direct employer results in this search.
          </p>
        </Card>
      ) : (
        <div className="grid gap-3">
          {filtered.map((item) => (
            <Card key={item._id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-start gap-2">
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium hover:underline line-clamp-2"
                    >
                      {item.title}
                    </a>
                    {item.isDirectEmployer && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                        <BadgeCheck className="h-3 w-3" />
                        Direct Employer
                      </span>
                    )}
                    {item.source === "google_jobs" && !item.isDirectEmployer && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-600 dark:text-amber-400">
                        <Briefcase className="h-3 w-3" />
                        Staffing
                      </span>
                    )}
                  </div>

                  <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
                    {item.company && (
                      <span className="inline-flex items-center gap-1">
                        <Building2 className="h-3 w-3" />
                        {item.company}
                      </span>
                    )}
                    {item.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {item.location}
                      </span>
                    )}
                    {item.platform && (
                      <span className="inline-flex items-center gap-1">
                        <Globe className="h-3 w-3" />
                        {item.platform}
                      </span>
                    )}
                    {item.date && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {item.date}
                      </span>
                    )}
                  </div>

                  {item.snippet && (
                    <p className="mt-2 text-xs text-muted-foreground line-clamp-3">
                      {item.snippet}
                    </p>
                  )}

                  {item.whatTheyNeed &&
                    item.whatTheyNeed !== item.snippet && (
                      <div className="mt-2 rounded-md bg-muted px-2 py-1.5 text-xs line-clamp-2">
                        <span className="font-medium">Needs: </span>
                        {item.whatTheyNeed}
                      </div>
                    )}
                </div>

                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-foreground"
                  aria-label="Open post"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
