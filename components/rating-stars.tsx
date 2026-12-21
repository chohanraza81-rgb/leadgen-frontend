import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function RatingStars({
  rating,
  size = 12,
}: {
  rating: number | string | null;
  size?: number;
}) {
  const num =
    typeof rating === "number"
      ? rating
      : typeof rating === "string" && rating.trim() !== ""
      ? Number(rating)
      : null;

  if (num === null || Number.isNaN(num)) {
    return <span className="text-xs text-muted-foreground">No rating</span>;
  }

  const full = Math.floor(num);
  const half = num - full >= 0.5;

  return (
    <div className="flex items-center gap-1">
      <div className="flex">
        {[0, 1, 2, 3, 4].map((i) => {
          const filled = i < full || (i === full && half);
          return (
            <Star
              key={i}
              style={{ width: size, height: size }}
              className={cn(
                filled ? "fill-amber-400 text-amber-400" : "text-muted"
              )}
            />
          );
        })}
      </div>
      <span className="text-xs text-muted-foreground">{num.toFixed(1)}</span>
    </div>
  );
}
