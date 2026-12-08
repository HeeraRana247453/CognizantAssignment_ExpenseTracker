"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CATEGORIES, SORT_OPTIONS } from "@/lib/constants";
import { inputClass } from "@/components/ui/Field";
import { LinkButton } from "@/components/ui/Button";

/**
 * Client Component. The URL is the single source of truth for filters:
 * changing a control updates `searchParams`, which makes the Server Component
 * page re-fetch. Filtered views are therefore shareable and survive refresh.
 */
export function ExpenseFilters({ canClear }: { canClear: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(urlQuery);
  const latest = useRef(searchParams);
  latest.current = searchParams;

  function update(key: string, value: string) {
    const next = new URLSearchParams(latest.current.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname);
  }

  // Debounce typing so we don't navigate on every keystroke.
  useEffect(() => {
    if (query === urlQuery) return;
    const t = setTimeout(() => update("q", query.trim()), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  // Keep the input in sync when the URL changes (e.g. "Clear filters").
  useEffect(() => setQuery(urlQuery), [urlQuery]);

  const select = (key: string, label: string, options: readonly { value: string; label: string }[], empty?: string) => (
    <div className="space-y-1">
      <label htmlFor={`f-${key}`} className="block text-xs font-medium text-slate-600">
        {label}
      </label>
      <select id={`f-${key}`} className={inputClass} value={searchParams.get(key) ?? (empty === undefined ? "date_desc" : "")} onChange={(e) => update(key, e.target.value)}>
        {empty !== undefined ? <option value="">{empty}</option> : null}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div role="search" className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-6">
      <div className="space-y-1 sm:col-span-2">
        <label htmlFor="f-q" className="block text-xs font-medium text-slate-600">
          Search by title
        </label>
        <input id="f-q" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="e.g. groceries" className={inputClass} />
      </div>
      {select("category", "Category", CATEGORIES.map((c) => ({ value: c, label: c })), "All categories")}
      <div className="space-y-1">
        <label htmlFor="f-from" className="block text-xs font-medium text-slate-600">
          From
        </label>
        <input id="f-from" type="date" className={inputClass} value={searchParams.get("from") ?? ""} onChange={(e) => update("from", e.target.value)} />
      </div>
      <div className="space-y-1">
        <label htmlFor="f-to" className="block text-xs font-medium text-slate-600">
          To
        </label>
        <input id="f-to" type="date" className={inputClass} value={searchParams.get("to") ?? ""} onChange={(e) => update("to", e.target.value)} />
      </div>
      {select("sort", "Sort by", SORT_OPTIONS)}
      {canClear ? (
        <div className="sm:col-span-2 lg:col-span-6">
          <LinkButton href="/expenses" variant="secondary">
            Clear filters
          </LinkButton>
        </div>
      ) : null}
    </div>
  );
}
