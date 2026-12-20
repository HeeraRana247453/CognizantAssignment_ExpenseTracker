import { AlertTriangle } from "lucide-react";
import Link from "next/link";
import { WARNING_THRESHOLD } from "@/lib/analytics";
import { formatCurrency } from "@/lib/format";
import { monthLabel } from "@/lib/date";
import type { BudgetComparison } from "@/types";

/** Warning banner for budgets at or above 80% (amber) or over 100% (red). Renders nothing when all is well. */
export function BudgetAlerts({ items, month, showLink = true }: { items: Pick<BudgetComparison, "label" | "percentage" | "status" | "remaining">[]; month: string; showLink?: boolean }) {
  const flagged = items.filter((i) => i.status !== "ok");
  if (flagged.length === 0) return null;

  return (
    <div role="alert" className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-900 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-100">
      <p className="flex items-center gap-2 font-medium">
        <AlertTriangle className="size-4" aria-hidden /> Budget warnings for {monthLabel(month)}
      </p>
      <ul className="mt-2 list-inside list-disc space-y-1 text-sm">
        {flagged.map((i) => (
          <li key={i.label}>
            <strong>{i.label}</strong>:{" "}
            {i.status === "over"
              ? `over budget by ${formatCurrency(-i.remaining)} (${i.percentage}% used)`
              : `${i.percentage}% used – only ${formatCurrency(i.remaining)} left (warning at ${WARNING_THRESHOLD}%)`}
          </li>
        ))}
      </ul>
      {showLink ? (
        <Link href={`/budgets?month=${month}`} className="mt-2 inline-block text-sm font-medium underline">
          Manage budgets
        </Link>
      ) : null}
    </div>
  );
}
