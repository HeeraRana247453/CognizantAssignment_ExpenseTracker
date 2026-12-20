import type { Metadata } from "next";
import { BudgetAlerts } from "@/components/BudgetAlerts";
import { BudgetManager } from "@/components/BudgetManager";
import { MonthPicker } from "@/components/MonthPicker";
import { monthLabel, parseMonthParam } from "@/lib/date";
import { fetchBudgets } from "@/lib/server-api";

export const metadata: Metadata = { title: "Budgets", description: "Set monthly and category budgets and track utilisation." };

export default async function BudgetsPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  const month = parseMonthParam((await searchParams).month);
  const budgets = await fetchBudgets(month);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Budgets</h1>
          <p className="text-sm text-muted">{monthLabel(month)}</p>
        </div>
        <MonthPicker month={month} />
      </div>

      <BudgetAlerts
        showLink={false}
        month={month}
        items={budgets.map((b) => ({ label: b.category ?? "Overall", percentage: b.percentage, status: b.status, remaining: b.remaining }))}
      />

      {/* key: remounts the optimistic state when the month changes */}
      <BudgetManager key={month} month={month} budgets={budgets} />
    </div>
  );
}
