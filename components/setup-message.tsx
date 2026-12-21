import { AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/card";

export function SetupMessage({
  title,
  message,
}: {
  title: string;
  message: string;
}) {
  return (
    <Card className="p-4 border-amber-500/30 bg-amber-500/5">
      <div className="flex items-start gap-3">
        <AlertTriangle className="h-5 w-5 text-amber-500 mt-0.5" />
        <div>
          <p className="text-sm font-medium">{title}</p>
          <p className="mt-1 text-xs text-muted-foreground">{message}</p>
        </div>
      </div>
    </Card>
  );
}
