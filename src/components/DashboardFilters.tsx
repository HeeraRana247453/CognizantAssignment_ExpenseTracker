import Link from "next/link";
import { dashboardPresets } from "@/lib/date";
import { buttonClass } from "@/components/ui/Button";
import { inputClass } from "@/components/ui/Field";
import type { DashboardRange } from "@/types";

/**
 * Server Component: preset ranges are plain links and the custom range is a plain GET form,
 * so date filtering works without any client JavaScript and lives in the URL.
 */
export function DashboardFilters({ range }: { range: DashboardRange }) {
  return (
    <div className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-4 lg:flex-row lg:items-end lg:justify-between">
      <nav aria-label="Date range presets" className="flex flex-wrap gap-2">
        {dashboardPresets().map(({ label, range: r }) => {
          const active = r.from === range.from && r.to === range.to;
          return (
            <Link
              key={label}
              href={`/dashboard?from=${r.from}&to=${r.to}`}
              aria-current={active ? "true" : undefined}
              className={`rounded-full border px-3 py-1 text-sm ${active ? "border-brand bg-brand text-on-brand" : "border-line-strong hover:bg-subtle"}`}
            >
              {label}
            </Link>
          );
        })}
      </nav>
      <form method="get" action="/dashboard" className="flex flex-wrap items-end gap-3">
        <div className="space-y-1">
          <label htmlFor="d-from" className="block text-xs font-medium text-muted">
            From
          </label>
          <input id="d-from" name="from" type="date" defaultValue={range.from} className={inputClass} />
        </div>
        <div className="space-y-1">
          <label htmlFor="d-to" className="block text-xs font-medium text-muted">
            To
          </label>
          <input id="d-to" name="to" type="date" defaultValue={range.to} className={inputClass} />
        </div>
        <button type="submit" className={buttonClass("secondary")}>
          Apply
        </button>
      </form>
    </div>
  );
}
