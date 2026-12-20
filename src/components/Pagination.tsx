import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { toQueryString } from "@/lib/expenses/filters";
import type { ExpenseFilters } from "@/types";

/** Page numbers to show: first, last, and a window around the current page ("…" for gaps). */
function pageWindow(page: number, total: number): (number | "gap")[] {
  const wanted = new Set([1, total, page - 1, page, page + 1].filter((p) => p >= 1 && p <= total));
  const sorted = [...wanted].sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  sorted.forEach((p, i) => {
    const prev = sorted[i - 1];
    if (prev !== undefined && p - prev > 1) out.push("gap");
    out.push(p);
  });
  return out;
}

/** Server Component: plain links, so pagination works without client JS and keeps all filters in the URL. */
export function Pagination({ page, totalPages, filters, basePath }: { page: number; totalPages: number; filters: ExpenseFilters; basePath: string }) {
  if (totalPages <= 1) return null;
  const href = (p: number) => `${basePath}${toQueryString(filters, { page: p })}`;
  const item = "inline-flex min-w-9 items-center justify-center rounded-md border px-3 py-1.5 text-sm";

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-center gap-2">
      {page > 1 ? (
        <Link href={href(page - 1)} className={`${item} border-line-strong hover:bg-subtle`} aria-label="Previous page">
          <ChevronLeft className="size-4" aria-hidden />
        </Link>
      ) : null}
      {pageWindow(page, totalPages).map((p, i) =>
        p === "gap" ? (
          <span key={`gap-${i}`} aria-hidden className="px-1 text-muted">
            …
          </span>
        ) : (
          <Link
            key={p}
            href={href(p)}
            aria-current={p === page ? "page" : undefined}
            aria-label={`Page ${p}`}
            className={`${item} ${p === page ? "border-brand bg-brand text-on-brand" : "border-line-strong hover:bg-subtle"}`}
          >
            {p}
          </Link>
        ),
      )}
      {page < totalPages ? (
        <Link href={href(page + 1)} className={`${item} border-line-strong hover:bg-subtle`} aria-label="Next page">
          <ChevronRight className="size-4" aria-hidden />
        </Link>
      ) : null}
    </nav>
  );
}
