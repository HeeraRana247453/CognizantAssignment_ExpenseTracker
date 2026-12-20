import type { BudgetStatus } from "@/types";

const fill: Record<BudgetStatus, string> = {
  ok: "bg-emerald-500",
  warning: "bg-amber-500",
  over: "bg-red-500",
};

/** `percentage` may exceed 100 (over budget); the bar itself is capped at 100%. */
export function ProgressBar({ percentage, status, label }: { percentage: number; status: BudgetStatus; label: string }) {
  const width = Math.max(0, Math.min(100, percentage));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.min(percentage, 100)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuetext={`${percentage}% used`}
      className="h-2.5 overflow-hidden rounded-full bg-subtle"
    >
      <div className={`h-full rounded-full transition-[width] ${fill[status]}`} style={{ width: `${width}%` }} />
    </div>
  );
}
