"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CATEGORIES, PAGE_SIZES, SORT_OPTIONS } from "@/lib/constants";
import { useDebouncedUrlParam } from "@/lib/hooks/useDebouncedUrlParam";
import { inputClass } from "@/components/ui/Field";
import { LinkButton } from "@/components/ui/Button";

type ParamChanges = Record<string, string | string[] | null>;

/**
 * Client Component. The URL is the single source of truth for filters:
 * every control writes to `searchParams`, which re-runs the Server Component page.
 * Filtered views are shareable, bookmarkable and survive a refresh. Any change resets to page 1.
 */
export function ExpenseFilters({ canClear }: { canClear: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function update(changes: ParamChanges) {
    const next = new URLSearchParams(window.location.search); // freshest URL, even mid-debounce
    for (const [key, value] of Object.entries(changes)) {
      next.delete(key);
      if (Array.isArray(value)) value.forEach((v) => next.append(key, v));
      else if (value) next.set(key, value);
    }
    next.delete("page");
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  const [q, setQ] = useDebouncedUrlParam(searchParams.get("q") ?? "", (v) => update({ q: v.trim() || null }), 350);
  const [min, setMin] = useDebouncedUrlParam(searchParams.get("minAmount") ?? "", (v) => update({ minAmount: v || null }));
  const [max, setMax] = useDebouncedUrlParam(searchParams.get("maxAmount") ?? "", (v) => update({ maxAmount: v || null }));

  const selected = searchParams.getAll("category").flatMap((c) => c.split(","));
  const toggleCategory = (c: string) =>
    update({ category: selected.includes(c) ? selected.filter((x) => x !== c) : [...selected, c] });

  const label = "block text-xs font-medium text-muted";

  return (
    <div role="search" aria-label="Filter expenses" className="space-y-4 rounded-lg border border-line bg-surface p-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-1 sm:col-span-2">
          <label htmlFor="f-q" className={label}>
            Search by title
          </label>
          <input id="f-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. groceries" className={inputClass} />
        </div>
        <div className="space-y-1">
          <label htmlFor="f-from" className={label}>
            From date
          </label>
          <input id="f-from" type="date" className={inputClass} value={searchParams.get("from") ?? ""} onChange={(e) => update({ from: e.target.value || null })} />
        </div>
        <div className="space-y-1">
          <label htmlFor="f-to" className={label}>
            To date
          </label>
          <input id="f-to" type="date" className={inputClass} value={searchParams.get("to") ?? ""} onChange={(e) => update({ to: e.target.value || null })} />
        </div>
        <div className="space-y-1">
          <label htmlFor="f-min" className={label}>
            Min amount
          </label>
          <input id="f-min" type="number" inputMode="decimal" min="0" value={min} onChange={(e) => setMin(e.target.value)} placeholder="0" className={inputClass} />
        </div>
        <div className="space-y-1">
          <label htmlFor="f-max" className={label}>
            Max amount
          </label>
          <input id="f-max" type="number" inputMode="decimal" min="0" value={max} onChange={(e) => setMax(e.target.value)} placeholder="No limit" className={inputClass} />
        </div>
        <div className="space-y-1">
          <label htmlFor="f-sort" className={label}>
            Sort by
          </label>
          <select id="f-sort" className={inputClass} value={searchParams.get("sort") ?? "date_desc"} onChange={(e) => update({ sort: e.target.value === "date_desc" ? null : e.target.value })}>
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label htmlFor="f-size" className={label}>
            Per page
          </label>
          <select id="f-size" className={inputClass} value={searchParams.get("pageSize") ?? "10"} onChange={(e) => update({ pageSize: e.target.value === "10" ? null : e.target.value })}>
            {PAGE_SIZES.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
      </div>

      <fieldset>
        <legend className={`${label} mb-1.5`}>Categories (select one or more)</legend>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => {
            const on = selected.includes(c);
            return (
              <button
                key={c}
                type="button"
                aria-pressed={on}
                onClick={() => toggleCategory(c)}
                className={`rounded-full border px-3 py-1 text-sm ${on ? "border-brand bg-brand text-on-brand" : "border-line-strong text-ink hover:bg-subtle"}`}
              >
                {c}
              </button>
            );
          })}
        </div>
      </fieldset>

      {canClear ? (
        <LinkButton href={pathname} variant="secondary">
          Clear filters
        </LinkButton>
      ) : null}
    </div>
  );
}
