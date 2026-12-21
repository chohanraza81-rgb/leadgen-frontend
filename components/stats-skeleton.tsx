import { Card } from "@/components/ui/card";

export function StatsSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
      {Array.from({ length: 6 }).map((_, i) => (
        <Card key={i} className="p-4">
          <div className="h-3 w-20 rounded bg-muted animate-pulse" />
          <div className="mt-3 h-6 w-12 rounded bg-muted animate-pulse" />
        </Card>
      ))}
    </div>
  );
}
