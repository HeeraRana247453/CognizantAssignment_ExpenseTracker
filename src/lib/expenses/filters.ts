import { CATEGORIES, DEFAULT_PAGE_SIZE, PAGE_SIZES, SORT_OPTIONS } from "@/lib/constants";
import { isValidDate } from "@/lib/date";
import type { Category, ExpenseFilters, SortOption } from "@/types";

export type RawParams = Record<string, string | string[] | undefined>;

/** `URLSearchParams` -> plain object, keeping repeated keys (`?category=A&category=B`) as arrays. */
export function searchParamsToRaw(sp: URLSearchParams): RawParams {
  const raw: RawParams = {};
  for (const key of new Set(sp.keys())) {
    const all = sp.getAll(key);
    raw[key] = all.length > 1 ? all : all[0];
  }
  return raw;
}

const asList = (v: string | string[] | undefined): string[] => (Array.isArray(v) ? v : v ? [v] : []);
const first = (v: string | string[] | undefined): string => asList(v)[0] ?? "";

function parseAmount(v: string): number | null {
  if (v.trim() === "") return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

/** Turns untrusted query params (page `searchParams` or a URL) into safe, typed filters. */
export function parseFilters(params: RawParams): ExpenseFilters {
  // Accepts `category=Food&category=Bills` as well as `category=Food,Bills`.
  const categories = [...new Set(asList(params.category).flatMap((c) => c.split(",")))].filter((c): c is Category =>
    (CATEGORIES as readonly string[]).includes(c),
  );

  let from = first(params.from);
  let to = first(params.to);
  if (!isValidDate(from)) from = "";
  if (!isValidDate(to)) to = "";
  if (from && to && from > to) [from, to] = [to, from];

  let minAmount = parseAmount(first(params.minAmount));
  let maxAmount = parseAmount(first(params.maxAmount));
  if (minAmount !== null && maxAmount !== null && minAmount > maxAmount) [minAmount, maxAmount] = [maxAmount, minAmount];

  const sort = first(params.sort);
  const pageSize = Number(first(params.pageSize));
  const page = Math.floor(Number(first(params.page)));

  return {
    q: first(params.q).trim().slice(0, 100),
    categories,
    from,
    to,
    minAmount,
    maxAmount,
    sort: SORT_OPTIONS.some((o) => o.value === sort) ? (sort as SortOption) : "date_desc",
    page: Number.isFinite(page) && page > 0 ? page : 1,
    pageSize: (PAGE_SIZES as readonly number[]).includes(pageSize) ? pageSize : DEFAULT_PAGE_SIZE,
  };
}

/** True when anything other than pagination is changed from the defaults. */
export function hasActiveFilters(f: ExpenseFilters): boolean {
  return Boolean(
    f.q || f.categories.length || f.from || f.to || f.minAmount !== null || f.maxAmount !== null || f.sort !== "date_desc",
  );
}

export function toQueryString(f: ExpenseFilters, overrides: Partial<ExpenseFilters> = {}): string {
  const x = { ...f, ...overrides };
  const p = new URLSearchParams();
  if (x.q) p.set("q", x.q);
  x.categories.forEach((c) => p.append("category", c));
  if (x.from) p.set("from", x.from);
  if (x.to) p.set("to", x.to);
  if (x.minAmount !== null) p.set("minAmount", String(x.minAmount));
  if (x.maxAmount !== null) p.set("maxAmount", String(x.maxAmount));
  if (x.sort !== "date_desc") p.set("sort", x.sort);
  if (x.pageSize !== DEFAULT_PAGE_SIZE) p.set("pageSize", String(x.pageSize));
  if (x.page > 1) p.set("page", String(x.page));
  const s = p.toString();
  return s ? `?${s}` : "";
}
