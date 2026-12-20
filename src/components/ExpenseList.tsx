import Link from "next/link";
import { CategoryBadge } from "@/components/CategoryBadge";
import { formatCurrency, formatDate } from "@/lib/format";
import type { Expense } from "@/types";

/** Server Component: purely presentational, no client JS shipped. */
export function ExpenseList({ expenses }: { expenses: Expense[] }) {
  return (
    <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
      {expenses.map((e) => (
        <li key={e.id}>
          <Link
            href={`/expenses/${e.id}`}
            className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3 hover:bg-subtle"
          >
            <div className="min-w-0">
              <p className="truncate font-medium">{e.title}</p>
              <p className="mt-0.5 text-xs text-muted">
                {formatDate(e.date)} · {e.paymentMethod}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <CategoryBadge category={e.category} />
              <span className="w-28 text-right font-semibold tabular-nums">{formatCurrency(e.amount)}</span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
