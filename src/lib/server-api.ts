import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import type {
  ApiFailure,
  ApiSuccess,
  BudgetWithUsage,
  DashboardData,
  Expense,
  ExpensePage,
  MonthlyReport,
} from "@/types";

/**
 * Server-side data fetching for Server Components.
 *
 * Pages call our own Route Handlers over HTTP (forwarding the session cookie), so
 * the Route Handlers stay the single backend contract (a mobile app could use them too).
 */
async function apiGet<T>(path: string): Promise<T> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? (host?.startsWith("localhost") ? "http" : "https");

  const res = await fetch(`${proto}://${host}${path}`, {
    cache: "no-store", // user-specific data must never be shared or cached
    headers: { cookie: h.get("cookie") ?? "" },
  });

  if (res.status === 401) redirect("/login");
  if (res.status === 404) notFound();
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as ApiFailure | null;
    throw new Error(body?.error ?? `Request failed with status ${res.status}`);
  }
  return ((await res.json()) as ApiSuccess<T>).data;
}

// Arguments are plain strings so React `cache` can de-duplicate identical calls within one render.
export const fetchExpenses = cache((queryString: string) => apiGet<ExpensePage>(`/api/expenses${queryString}`));
export const fetchExpense = cache((id: string) => apiGet<Expense>(`/api/expenses/${encodeURIComponent(id)}`));
export const fetchDashboard = cache((from: string, to: string) =>
  apiGet<DashboardData>(`/api/dashboard?from=${from}&to=${to}`),
);
export const fetchBudgets = cache((month: string) => apiGet<BudgetWithUsage[]>(`/api/budgets?month=${month}`));
export const fetchMonthlyReport = cache((month: string) => apiGet<MonthlyReport>(`/api/reports/monthly?month=${month}`));
