"use client";

import { AlertTriangle } from "lucide-react";
import { useEffect, useState } from "react";
import { toUsage, WARNING_THRESHOLD } from "@/lib/analytics";
import { formatCurrency } from "@/lib/format";
import { monthLabel } from "@/lib/date";
import type { ApiSuccess, BudgetWithUsage, Category } from "@/types";

interface BudgetHintProps {
  /** `YYYY-MM` of the date currently typed in the form. */
  month: string;
  category: string;
  amount: number;
  /** When editing: the saved expense, so its own amount isn't counted twice. */
  original?: { month: string; category: Category; amount: number };
}

/**
 * Live "remaining budget" preview shown inside the expense form.
 * Re-fetches when the month changes and recalculates instantly as category / amount change.
 */
export function BudgetHint({ month, category, amount, original }: BudgetHintProps) {
  const [budgets, setBudgets] = useState<BudgetWithUsage[]>([]);

  useEffect(() => {
    if (!/^\d{4}-\d{2}$/.test(month)) return;
    const controller = new AbortController();
    fetch(`/api/budgets?month=${month}`, { signal: controller.signal })
      .then((res) => (res.ok ? (res.json() as Promise<ApiSuccess<BudgetWithUsage[]>>) : null))
      .then((json) => setBudgets(json?.data ?? []))
      .catch(() => undefined); // aborted or offline: the hint is optional
    return () => controller.abort();
  }, [month]);

  const typed = Number.isFinite(amount) && amount > 0 ? amount : 0;
  const relevant = budgets.filter((b) => b.category === null || b.category === category);
  if (relevant.length === 0) return null;

  return (
    <div className="space-y-2 rounded-md border border-line bg-subtle p-3 text-sm" aria-live="polite">
      <p className="font-medium">Budget check for {monthLabel(month)}</p>
      {relevant.map((b) => {
        const counted = original && original.month === month && (b.category === null || b.category === original.category) ? original.amount : 0;
        const after = toUsage(b, b.spent - counted + typed);
        return (
          <p key={b.id} className={after.status === "ok" ? "text-muted" : "flex items-start gap-1.5 text-amber-700 dark:text-amber-300"}>
            {after.status === "ok" ? null : <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />}
            <span>
              <span className="font-medium text-ink">{b.category ?? "Overall"}</span>:{" "}
              {after.remaining >= 0
                ? `${formatCurrency(after.remaining)} left of ${formatCurrency(b.amount)} after this expense (${after.percentage}% used)`
                : `over by ${formatCurrency(-after.remaining)} (${after.percentage}% of ${formatCurrency(b.amount)})`}
              {after.status === "warning" ? ` – above the ${WARNING_THRESHOLD}% warning level` : ""}
            </span>
          </p>
        );
      })}
    </div>
  );
}
