import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function RatingStars({
  rating: ratingRaw,
  size = 12,
}: {
  rating: number | string | null;
  size?: number;
}) {
  // The API may send the rating as a string, so convert it before using number methods.
  const rating = ratingRaw === null || ratingRaw === undefined || ratingRaw === "" ? NaN : Number(ratingRaw);
  if (!Number.isFinite(rating)) {
    return <span className="text-xs text-muted-foreground">No rating</span>;
  }
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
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
      <span className="text-xs text-muted-foreground">
        {rating.toFixed(1)}
      </span>
    </div>
  );
}
