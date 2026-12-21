import { cn } from "@/lib/utils";

export function ScoreRing({
  score,
  size = 44,
  stroke = 4,
  reasons,
}: {
  score: number | string;
  size?: number;
  stroke?: number;
  reasons?: string[];
}) {
  const num =
    typeof score === "number"
      ? score
      : typeof score === "string" && score.trim() !== ""
      ? Number(score)
      : 0;
  const safeScore = Number.isNaN(num) ? 0 : Math.max(0, Math.min(100, num));

  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safeScore / 100) * circumference;

  const color =
    safeScore >= 70
      ? "text-emerald-500"
      : safeScore >= 40
      ? "text-amber-500"
      : "text-red-500";

  return (
    <div
      className="relative inline-flex items-center justify-center"
      title={reasons?.join(", ")}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
          className="fill-none stroke-muted"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={cn("fill-none", color)}
          style={{ stroke: "currentColor" }}
        />
      </svg>
      <span className="absolute text-[11px] font-semibold">
        {Math.round(safeScore)}
      </span>
    </div>
  );
}
