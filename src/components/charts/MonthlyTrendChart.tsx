"use client";

import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { axisTick, gridStroke, tooltipStyle } from "@/components/charts/chartStyle";
import { formatCompact, formatCurrency } from "@/lib/format";
import type { MonthlyTrendPoint } from "@/types";

/** Monthly spending as bars, with the overall monthly budget (if set) as a line. */
export function MonthlyTrendChart({ data }: { data: MonthlyTrendPoint[] }) {
  const hasBudget = data.some((d) => d.budget !== null);
  return (
    <div role="img" aria-label={`Monthly expense trend over ${data.length} months`} className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid stroke={gridStroke} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" tick={axisTick} tickLine={false} axisLine={{ stroke: gridStroke }} />
          <YAxis tick={axisTick} tickLine={false} axisLine={false} width={48} tickFormatter={(v: number) => formatCompact(v)} />
          <Tooltip {...tooltipStyle} formatter={(value) => formatCurrency(Number(value))} cursor={{ fill: "var(--subtle)" }} />
          <Legend wrapperStyle={{ fontSize: 12, color: "var(--muted)" }} />
          <Bar dataKey="total" name="Spent" fill="var(--brand)" radius={[4, 4, 0, 0]} maxBarSize={48} />
          {hasBudget ? (
            <Line dataKey="budget" name="Monthly budget" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} connectNulls type="monotone" />
          ) : null}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
