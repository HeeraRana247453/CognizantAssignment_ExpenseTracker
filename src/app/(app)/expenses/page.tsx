import type { Metadata } from "next";
import { Download } from "lucide-react";
import { Suspense } from "react";
import { EmptyState } from "@/components/EmptyState";
import { ExpenseFilters } from "@/components/ExpenseFilters";
import { ExpenseTable } from "@/components/ExpenseTable";
import { Pagination } from "@/components/Pagination";
import { buttonClass, LinkButton } from "@/components/ui/Button";
import { hasActiveFilters, parseFilters, toQueryString, type RawParams } from "@/lib/expenses/filters";
import { formatCurrency } from "@/lib/format";
import { fetchExpenses } from "@/lib/server-api";

export const metadata: Metadata = { title: "Expenses", description: "Search, filter, sort and manage your expenses." };

export default async function ExpensesPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const filters = parseFilters(await searchParams);
  const result = await fetchExpenses(toQueryString(filters));
  const active = hasActiveFilters(filters);
  // CSV export uses the same filters but never the page number.
  const exportHref = `/api/expenses/export${toQueryString(filters, { page: 1 })}`;

  const first = (result.page - 1) * result.pageSize + 1;
  const last = first + result.items.length - 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Expenses</h1>
        <div className="flex flex-wrap gap-2">
          <a href={exportHref} download className={buttonClass("secondary")}>
            <Download className="size-4" aria-hidden /> Export CSV
          </a>
          <LinkButton href="/expenses/new">Add expense</LinkButton>
        </div>
      </div>

      {/* useSearchParams in a Client Component needs a Suspense boundary */}
      <Suspense fallback={<div className="h-56 rounded-lg border border-line bg-surface" />}>
        <ExpenseFilters canClear={active} />
      </Suspense>

      {result.total === 0 ? (
        active ? (
          <EmptyState title="No expenses match these filters">Try different filters or clear them.</EmptyState>
        ) : (
          <EmptyState title="No expenses yet">
            <LinkButton href="/expenses/new">Add your first expense</LinkButton>
          </EmptyState>
        )
      ) : (
        <>
          <p className="text-sm text-muted" aria-live="polite">
            Showing {first}–{last} of {result.total} {result.total === 1 ? "expense" : "expenses"} · total {formatCurrency(result.totalAmount)}
          </p>
          <ExpenseTable expenses={result.items} />
          <Pagination page={result.page} totalPages={result.totalPages} filters={filters} basePath="/expenses" />
        </>
      )}
    </div>
  );
}
