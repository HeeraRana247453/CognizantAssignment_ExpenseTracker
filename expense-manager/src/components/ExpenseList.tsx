import Link from "next/link";
import { CategoryBadge } from "@/components/CategoryBadge";
import { formatCurrency, formatDate } from "@/lib/format";
import type { Expense } from "@/types";

/** Server Component: purely presentational, no client JS shipped. */
export function ExpenseList({ expenses }: { expenses: Expense[] }) {
  return (
    <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white">
      {expenses.map((e) => (
        <li key={e.id}>
          <Link
            href={`/expenses/${e.id}`}
            className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3 hover:bg-slate-50"
          >
            <div className="min-w-0">
              <p className="truncate font-medium">{e.title}</p>
              <p className="mt-0.5 text-xs text-slate-500">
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
