"use client";

import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { tooltipStyle } from "@/components/charts/chartStyle";
import { CATEGORY_COLORS } from "@/lib/constants";
import { formatCurrency } from "@/lib/format";
import type { CategorySummary } from "@/types";

/** Donut chart of spending share per category. */
export function CategoryPieChart({ data }: { data: CategorySummary[] }) {
  const slices = data.filter((d) => d.total > 0);
  if (slices.length === 0) return <p className="py-16 text-center text-sm text-muted">No spending in this period.</p>;

  return (
    <div role="img" aria-label={`Spending by category: ${slices.map((s) => `${s.category} ${s.percentage}%`).join(", ")}`} className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={slices} dataKey="total" nameKey="category" innerRadius="55%" outerRadius="80%" paddingAngle={2} stroke="var(--surface)">
            {slices.map((s) => (
              <Cell key={s.category} fill={CATEGORY_COLORS[s.category]} />
            ))}
          </Pie>
          <Tooltip {...tooltipStyle} formatter={(value) => formatCurrency(Number(value))} />
          <Legend wrapperStyle={{ fontSize: 12, color: "var(--muted)" }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
