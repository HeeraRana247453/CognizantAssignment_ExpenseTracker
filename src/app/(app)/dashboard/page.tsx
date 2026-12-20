import type { Metadata } from "next";
import Link from "next/link";
import { BudgetAlerts } from "@/components/BudgetAlerts";
import { BudgetVsActualChart } from "@/components/charts/BudgetVsActualChart";
import { CategoryPieChart } from "@/components/charts/CategoryPieChart";
import { MonthlyTrendChart } from "@/components/charts/MonthlyTrendChart";
import { DashboardFilters } from "@/components/DashboardFilters";
import { EmptyState } from "@/components/EmptyState";
import { ExpenseList } from "@/components/ExpenseList";
import { StatCard } from "@/components/StatCard";
import { LinkButton } from "@/components/ui/Button";
import { monthLabel, parseRange } from "@/lib/date";
import type { RawParams } from "@/lib/expenses/filters";
import { formatCurrency, formatDate } from "@/lib/format";
import { fetchDashboard } from "@/lib/server-api";

export const metadata: Metadata = { title: "Dashboard", description: "Your spending trends, categories and budgets at a glance." };

const Card = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="rounded-lg border border-line bg-surface p-4">
    <h2 className="mb-3 text-base font-semibold">{title}</h2>
    {children}
  </section>
);

export default async function DashboardPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const range = parseRange(await searchParams);
  const data = await fetchDashboard(range.from, range.to);
  const budgetLabel = monthLabel(data.budgetMonth);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <LinkButton href="/expenses/new">Add expense</LinkButton>
      </div>

      <DashboardFilters range={range} />
      <p className="text-sm text-muted">
        Showing {formatDate(range.from)} – {formatDate(range.to)}
      </p>

      <BudgetAlerts items={data.budgetVsActual} month={data.budgetMonth} />

      <section aria-label="Totals" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total in period" value={formatCurrency(data.totalExpenses)} />
        <StatCard label="This month" value={formatCurrency(data.monthExpenses)} hint="Current calendar month" />
        <StatCard label="Transactions" value={String(data.totalTransactions)} hint="In selected period" />
        <StatCard
          label={`Budget left (${budgetLabel})`}
          value={data.monthlyBudget ? formatCurrency(data.monthlyBudget.remaining) : "No budget"}
          hint={data.monthlyBudget ? `${data.monthlyBudget.percentage}% of ${formatCurrency(data.monthlyBudget.amount)} used` : "Set an overall budget"}
        />
      </section>

      {data.totalTransactions === 0 ? (
        <EmptyState title="No expenses in this period">
          <LinkButton href="/expenses/new">Add an expense</LinkButton>
        </EmptyState>
      ) : (
        <>
          <Card title="Monthly expense trend">
            <MonthlyTrendChart data={data.trend} />
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card title="Spending by category">
              <CategoryPieChart data={data.byCategory} />
            </Card>
            <Card title={`Budget vs actual (${budgetLabel})`}>
              {data.budgetVsActual.length > 0 ? (
                <BudgetVsActualChart data={data.budgetVsActual} />
              ) : (
                <div className="flex h-72 flex-col items-center justify-center gap-3 text-center text-sm text-muted">
                  <p>No budgets set for {budgetLabel}.</p>
                  <LinkButton href={`/budgets?month=${data.budgetMonth}`} variant="secondary">
                    Create a budget
                  </LinkButton>
                </div>
              )}
            </Card>
          </div>

          <section aria-labelledby="recent">
            <div className="mb-3 flex items-baseline justify-between">
              <h2 id="recent" className="text-lg font-semibold">
                Recent expenses
              </h2>
              <Link href="/expenses" className="text-sm font-medium text-brand underline">
                View all
              </Link>
            </div>
            <ExpenseList expenses={data.recent} />
          </section>
        </>
      )}
    </div>
  );
}
