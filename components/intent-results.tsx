import { Card } from "@/components/ui/card";
import { ExternalLink, Calendar, Globe } from "lucide-react";
import type { CustomerLead } from "@/lib/types";

export function IntentResults({ items }: { items: CustomerLead[] }) {
  if (items.length === 0) {
    return (
      <Card className="p-6 text-center">
        <p className="text-sm font-medium">No posts yet</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Run a customer intent search to see public posts.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Posts</h2>
        <span className="text-xs text-muted-foreground">
          {items.length} total
        </span>
      </div>
      <div className="grid gap-3">
        {items.map((item) => (
          <Card key={item._id} className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium hover:underline line-clamp-2"
                >
                  {item.title}
                </a>
                <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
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
                {item.whatTheyNeed && (
                  <div className="mt-2 rounded-md bg-muted px-2 py-1.5 text-xs">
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
    </div>
  );
}
