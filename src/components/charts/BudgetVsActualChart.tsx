"use client";

import { Bar, BarChart, CartesianGrid, Cell, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { axisTick, gridStroke, tooltipStyle } from "@/components/charts/chartStyle";
import { STATUS_COLORS } from "@/lib/constants";
import { formatCompact, formatCurrency } from "@/lib/format";
import type { BudgetComparison } from "@/types";

/** Budget vs actual spending per budgeted category. Actual bars turn amber (>=80%) or red (over). */
export function BudgetVsActualChart({ data }: { data: BudgetComparison[] }) {
  return (
    <div role="img" aria-label={`Budget versus actual spending: ${data.map((d) => `${d.label} ${d.percentage}%`).join(", ")}`} className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid stroke={gridStroke} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" tick={axisTick} tickLine={false} axisLine={{ stroke: gridStroke }} />
          <YAxis tick={axisTick} tickLine={false} axisLine={false} width={48} tickFormatter={(v: number) => formatCompact(v)} />
          <Tooltip {...tooltipStyle} formatter={(value) => formatCurrency(Number(value))} cursor={{ fill: "var(--subtle)" }} />
          <Legend wrapperStyle={{ fontSize: 12, color: "var(--muted)" }} />
          <Bar dataKey="budget" name="Budget" fill="var(--line-strong)" radius={[4, 4, 0, 0]} maxBarSize={32} />
          <Bar dataKey="spent" name="Actual" radius={[4, 4, 0, 0]} maxBarSize={32}>
            {data.map((d) => (
              <Cell key={d.label} fill={STATUS_COLORS[d.status]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
