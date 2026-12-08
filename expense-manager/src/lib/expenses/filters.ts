import { CATEGORIES, SORT_OPTIONS } from "@/lib/constants";
import type { Category, ExpenseFilters, SortOption } from "@/types";

export type RawParams = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined): string => (Array.isArray(v) ? (v[0] ?? "") : (v ?? ""));
const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);

/** Turns untrusted query params (page `searchParams` or a URL) into safe, typed filters. */
export function parseFilters(params: RawParams): ExpenseFilters {
  const category = first(params.category);
  const from = first(params.from);
  const to = first(params.to);
  const sort = first(params.sort);

  return {
    q: first(params.q).trim().slice(0, 100),
    category: (CATEGORIES as readonly string[]).includes(category) ? (category as Category) : "",
    from: isDate(from) ? from : "",
    to: isDate(to) ? to : "",
    sort: SORT_OPTIONS.some((o) => o.value === sort) ? (sort as SortOption) : "date_desc",
  };
}

export function hasActiveFilters(f: ExpenseFilters): boolean {
  return Boolean(f.q || f.category || f.from || f.to || f.sort !== "date_desc");
}

export function toQueryString(f: ExpenseFilters): string {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  if (f.category) p.set("category", f.category);
  if (f.from) p.set("from", f.from);
  if (f.to) p.set("to", f.to);
  if (f.sort !== "date_desc") p.set("sort", f.sort);
  const s = p.toString();
  return s ? `?${s}` : "";
}
