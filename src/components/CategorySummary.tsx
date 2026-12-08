import { CATEGORY_STYLES } from "@/lib/constants";
import { formatCurrency } from "@/lib/format";
import type { CategorySummary as Summary } from "@/types";

export function CategorySummary({ items }: { items: Summary[] }) {
  return (
    <ul className="space-y-4">
      {items.map((item) => (
        <li key={item.category}>
          <div className="flex items-baseline justify-between gap-2 text-sm">
            <span className="font-medium">{item.category}</span>
            <span className="tabular-nums text-slate-600">
              {formatCurrency(item.total)} · {item.count} {item.count === 1 ? "expense" : "expenses"}
            </span>
          </div>
          <div
            className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-label={`${item.category} share of total`}
            aria-valuenow={item.percentage}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className={`h-full rounded-full ${CATEGORY_STYLES[item.category].bar}`} style={{ width: `${item.percentage}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
