import { cn } from "@/lib/utils";
import type { LeadStatus } from "@/lib/types";

const STYLES: Record<LeadStatus, string> = {
  New: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  Messaged: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  Replied: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
  Interested: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  Client: "bg-green-500/10 text-green-600 dark:text-green-400",
  "Not Interested": "bg-red-500/10 text-red-600 dark:text-red-400",
};

export function StatusBadge({ status }: { status: LeadStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
        STYLES[status]
      )}
    >
      {status}
    </span>
  );
}
