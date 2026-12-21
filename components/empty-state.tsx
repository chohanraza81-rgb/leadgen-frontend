import { Search } from "lucide-react";

export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="rounded-full bg-muted p-3">
        <Search className="h-5 w-5 text-muted-foreground" />
      </div>
      <p className="mt-3 text-sm font-medium">No leads yet</p>
      <p className="mt-1 text-xs text-muted-foreground max-w-xs">
        Run a search to populate your leads. Cached results appear instantly
        within 7 days.
      </p>
    </div>
  );
}
