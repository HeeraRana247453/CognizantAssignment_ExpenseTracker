import type { Metadata } from "next";
import { Suspense } from "react";
import { EmptyState } from "@/components/EmptyState";
import { ExpenseFilters } from "@/components/ExpenseFilters";
import { ExpenseList } from "@/components/ExpenseList";
import { LinkButton } from "@/components/ui/Button";
import { hasActiveFilters, parseFilters, type RawParams } from "@/lib/expenses/filters";
import { formatCurrency } from "@/lib/format";
import { fetchExpenses } from "@/lib/server-api";

export const metadata: Metadata = { title: "Expenses", description: "Search, filter and manage your expenses." };

export default async function ExpensesPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const filters = parseFilters(await searchParams);
  const expenses = await fetchExpenses(filters);
  const active = hasActiveFilters(filters);
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Expenses</h1>
        <LinkButton href="/expenses/new">Add expense</LinkButton>
      </div>

      {/* useSearchParams in a Client Component needs a Suspense boundary */}
      <Suspense fallback={<div className="h-28 rounded-lg border border-slate-200 bg-white" />}>
        <ExpenseFilters canClear={active} />
      </Suspense>

      {expenses.length === 0 ? (
        active ? (
          <EmptyState title="No expenses match these filters">Try a different search or clear the filters.</EmptyState>
        ) : (
          <EmptyState title="No expenses yet">
            <LinkButton href="/expenses/new">Add your first expense</LinkButton>
          </EmptyState>
        )
      ) : (
        <>
          <p className="text-sm text-slate-600" aria-live="polite">
            {expenses.length} {expenses.length === 1 ? "expense" : "expenses"} · {formatCurrency(total)}
          </p>
          <ExpenseList expenses={expenses} />
        </>
      )}
    </div>
  );
}
