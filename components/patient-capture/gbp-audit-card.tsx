"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScoreRing } from "@/components/score-ring";
import {
  AlertTriangle,
  CheckCircle2,
  Image,
  Star,
  HelpCircle,
  Tag,
  Wrench,
  RefreshCw,
} from "lucide-react";
import type { GbpAudit } from "@/lib/types";

export function GbpAuditCard({
  audit,
  onRetry,
  loading,
}: {
  audit: GbpAudit | null;
  onRetry?: () => void;
  loading?: boolean;
}) {
  if (!audit) {
    return (
      <Card className="p-6 text-center space-y-3">
        <p className="text-sm font-medium">No GBP audit yet</p>
        <p className="text-xs text-muted-foreground">
          Run full capture to audit this business's Google Business Profile.
          If audit fails, SerpApi may not have place data for this business.
        </p>
        {onRetry && (
          <Button
            variant="outline"
            size="sm"
            onClick={onRetry}
            disabled={loading}
          >
            <RefreshCw className="mr-2 h-3.5 w-3.5" />
            Retry GBP Audit
          </Button>
        )}
      </Card>
    );
  }

  return (
    <Card className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold">GBP Audit</h2>
          <p className="text-[11px] text-muted-foreground">
            {audit.businessName} — {audit.city}
          </p>
        </div>
        <ScoreRing score={audit.score} size={48} />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <Stat
          icon={<Tag className="h-4 w-4" />}
          label="Categories"
          value={audit.categories.length}
        />
        <Stat
          icon={<Wrench className="h-4 w-4" />}
          label="Services"
          value={audit.services.length}
        />
        <Stat
          icon={<Image className="h-4 w-4" />}
          label="Photos"
          value={audit.photosCount === null ? "—" : audit.photosCount}
        />
        <Stat
          icon={<HelpCircle className="h-4 w-4" />}
          label="Q&A"
          value={audit.qaCount === null ? "—" : audit.qaCount}
        />
        <Stat
          icon={<Star className="h-4 w-4" />}
          label="Reviews"
          value={
            audit.reviewsCount === null
              ? "—"
              : `${audit.reviewsCount}${
                  audit.rating ? ` · ${audit.rating.toFixed(1)}★` : ""
                }`
          }
        />
      </div>

      {audit.missingItems.length > 0 ? (
        <div className="rounded-md bg-amber-500/10 p-3 space-y-1.5">
          <p className="text-xs font-medium flex items-center gap-1">
            <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
            Missing / Needs improvement
          </p>
          {audit.missingItems.map((item, i) => (
            <p key={i} className="text-xs text-muted-foreground">
              · {item}
            </p>
          ))}
        </div>
      ) : (
        <div className="rounded-md bg-emerald-500/10 px-3 py-2 flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="h-4 w-4" />
          GBP looks complete
        </div>
      )}
    </Card>
  );
}

function Stat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
}) {
  return (
    <div className="rounded-md border p-2.5">
      <div className="flex items-center gap-1.5 text-muted-foreground">
        {icon}
        <span className="text-[10px] uppercase tracking-wide">{label}</span>
      </div>
      <div className="mt-1 text-base font-semibold">{value}</div>
    </div>
  );
}
