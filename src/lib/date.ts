import type { DashboardRange } from "@/types";

const pad = (n: number) => String(n).padStart(2, "0");

export function toISODate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
export const todayISO = () => toISODate(new Date());
export const currentMonth = () => todayISO().slice(0, 7);

export const isValidMonth = (v: string) => /^\d{4}-(0[1-9]|1[0-2])$/.test(v);
export const isValidDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`));

function parseMonth(month: string): [number, number] {
  const [y, m] = month.split("-");
  return [Number(y), Number(m)];
}

export function addMonths(month: string, delta: number): string {
  const [y, m] = parseMonth(month);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`;
}

export function daysInMonth(month: string): number {
  const [y, m] = parseMonth(month);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

export const startOfMonth = (month: string) => `${month}-01`;
export const endOfMonth = (month: string) => `${month}-${pad(daysInMonth(month))}`;

/** Inclusive list of `YYYY-MM` between two months. */
export function monthsBetween(from: string, to: string): string[] {
  const result: string[] = [];
  for (let m = from; m <= to && result.length < 600; m = addMonths(m, 1)) result.push(m);
  return result;
}

export function monthLabel(month: string, style: "long" | "short" = "long"): string {
  return new Intl.DateTimeFormat("en", { month: style, year: "numeric", timeZone: "UTC" }).format(new Date(`${month}-01T00:00:00Z`));
}

/** Parses `?month=` falling back to the current month. */
export function parseMonthParam(value: string | undefined | null): string {
  return value && isValidMonth(value) ? value : currentMonth();
}

export function defaultRange(): DashboardRange {
  return { from: startOfMonth(addMonths(currentMonth(), -5)), to: todayISO() };
}

/** Validates dashboard `from`/`to`, falling back to the default (last 6 months). */
export function parseRange(params: Record<string, string | string[] | undefined>): DashboardRange {
  const pick = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const def = defaultRange();
  let from = pick(params.from);
  let to = pick(params.to);
  if (!isValidDate(from)) from = def.from;
  if (!isValidDate(to)) to = def.to;
  if (from > to) [from, to] = [to, from];
  return { from, to };
}

export function dashboardPresets(): { label: string; range: DashboardRange }[] {
  const cm = currentMonth();
  const to = todayISO();
  return [
    { label: "This month", range: { from: startOfMonth(cm), to } },
    { label: "Last 3 months", range: { from: startOfMonth(addMonths(cm, -2)), to } },
    { label: "Last 6 months", range: { from: startOfMonth(addMonths(cm, -5)), to } },
    { label: "This year", range: { from: `${cm.slice(0, 4)}-01-01`, to } },
    { label: "All time", range: { from: "2000-01-01", to } },
  ];
}
