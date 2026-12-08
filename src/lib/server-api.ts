import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { toQueryString } from "@/lib/expenses/filters";
import type { ApiFailure, ApiSuccess, DashboardStats, Expense, ExpenseFilters } from "@/types";

/**
 * Server-side data fetching for Server Components.
 *
 * Pages call our own Route Handlers over HTTP (forwarding the session cookie), so
 * the Route Handlers are the single backend contract. In Phase 2 the same
 * endpoints can be consumed by a mobile app or another service.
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

// `cache` de-duplicates identical calls within one render (e.g. generateMetadata + page).
export const fetchExpenses = cache((filters: ExpenseFilters) =>
  apiGet<Expense[]>(`/api/expenses${toQueryString(filters)}`),
);
export const fetchExpense = cache((id: string) => apiGet<Expense>(`/api/expenses/${encodeURIComponent(id)}`));
export const fetchDashboard = cache(() => apiGet<DashboardStats>("/api/dashboard"));
