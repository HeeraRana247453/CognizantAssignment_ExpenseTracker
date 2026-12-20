/** Shared Recharts styling. CSS variables make charts follow the light/dark theme automatically. */
export const axisTick = { fill: "var(--muted)", fontSize: 12 } as const;
export const gridStroke = "var(--line)";
export const tooltipStyle = {
  contentStyle: { background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 8, color: "var(--ink)" },
  labelStyle: { color: "var(--ink)", fontWeight: 600 },
  itemStyle: { color: "var(--ink)" },
} as const;
