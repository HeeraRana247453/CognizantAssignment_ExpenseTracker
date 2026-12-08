import type { Metadata } from "next";
import Link from "next/link";
import { CategorySummary } from "@/components/CategorySummary";
import { EmptyState } from "@/components/EmptyState";
import { ExpenseList } from "@/components/ExpenseList";
import { StatCard } from "@/components/StatCard";
import { LinkButton } from "@/components/ui/Button";
import { formatCurrency } from "@/lib/format";
import { fetchDashboard } from "@/lib/server-api";

export const metadata: Metadata = { title: "Dashboard", description: "Your spending at a glance." };

export default async function DashboardPage() {
  const stats = await fetchDashboard();
  const monthName = new Date().toLocaleString("en", { month: "long" });

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <LinkButton href="/expenses/new">Add expense</LinkButton>
      </div>

      <section aria-label="Totals" className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total expenses" value={formatCurrency(stats.totalExpenses)} />
        <StatCard label={`${monthName} expenses`} value={formatCurrency(stats.monthExpenses)} hint="Current month" />
        <StatCard label="Transactions" value={String(stats.totalTransactions)} />
      </section>

      {stats.totalTransactions === 0 ? (
        <EmptyState title="No expenses yet">
          <LinkButton href="/expenses/new">Add your first expense</LinkButton>
        </EmptyState>
      ) : (
        <div className="grid gap-8 lg:grid-cols-5">
          <section aria-labelledby="by-category" className="lg:col-span-2">
            <h2 id="by-category" className="mb-3 text-lg font-semibold">
              By category
            </h2>
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <CategorySummary items={stats.byCategory} />
            </div>
          </section>
          <section aria-labelledby="recent" className="lg:col-span-3">
            <div className="mb-3 flex items-baseline justify-between">
              <h2 id="recent" className="text-lg font-semibold">
                Recent expenses
              </h2>
              <Link href="/expenses" className="text-sm font-medium text-brand underline">
                View all
              </Link>
            </div>
            <ExpenseList expenses={stats.recent} />
          </section>
        </div>
      )}
    </div>
  );
}
