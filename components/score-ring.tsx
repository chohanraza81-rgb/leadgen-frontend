import { cn } from "@/lib/utils";

export function ScoreRing({
  score,
  size = 44,
  stroke = 4,
  reasons,
}: {
  score: number;
  size?: number;
  stroke?: number;
  reasons?: string[];
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const color =
    score >= 70
      ? "text-emerald-500"
      : score >= 40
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
      <span className="absolute text-[11px] font-semibold">{score}</span>
    </div>
  );
}
