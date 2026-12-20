import { CATEGORIES, PAYMENT_METHODS } from "@/lib/constants";
import { addMonths, daysInMonth, monthLabel, monthsBetween, toISODate } from "@/lib/date";
import type {
  Budget,
  BudgetComparison,
  BudgetStatus,
  BudgetWithUsage,
  CategorySummary,
  DashboardData,
  DashboardRange,
  Expense,
  MonthlyReport,
} from "@/types";

/**
 * Pure calculation helpers (no I/O): easy to unit-test and reused by the dashboard,
 * budgets and reports. Callers pass in ONLY the current user's expenses / budgets.
 */
export const WARNING_THRESHOLD = 80;

export const round2 = (n: number) => Math.round(n * 100) / 100;
export const sumAmounts = (list: Expense[]) => round2(list.reduce((s, e) => s + e.amount, 0));

export function toUsage(budget: Budget, spent: number): BudgetWithUsage {
  const percentage = budget.amount > 0 ? Math.round((spent / budget.amount) * 100) : 0;
  const status: BudgetStatus = percentage > 100 ? "over" : percentage >= WARNING_THRESHOLD ? "warning" : "ok";
  return { ...budget, spent: round2(spent), remaining: round2(budget.amount - spent), percentage, status };
}

export function budgetsWithUsage(expenses: Expense[], budgets: Budget[], month: string): BudgetWithUsage[] {
  const inMonth = expenses.filter((e) => e.date.startsWith(month));
  return budgets
    .filter((b) => b.month === month)
    .map((b) => toUsage(b, sumAmounts(b.category === null ? inMonth : inMonth.filter((e) => e.category === b.category))))
    .sort((a, b) => (a.category ?? "").localeCompare(b.category ?? "")); // overall (null -> "") first
}

export function summariseByCategory(list: Expense[]): CategorySummary[] {
  const total = list.reduce((s, e) => s + e.amount, 0);
  return CATEGORIES.map((category) => {
    const items = list.filter((e) => e.category === category);
    const sum = items.reduce((s, e) => s + e.amount, 0);
    return { category, total: round2(sum), count: items.length, percentage: total > 0 ? Math.round((sum / total) * 100) : 0 };
  }).sort((a, b) => b.total - a.total);
}

export function buildDashboard(expenses: Expense[], budgets: Budget[], range: DashboardRange, now = new Date()): DashboardData {
  const today = toISODate(now);
  const thisMonth = today.slice(0, 7);
  const inRange = expenses.filter((e) => e.date >= range.from && e.date <= range.to);

  const rangeEndMonth = range.to.slice(0, 7);
  const budgetMonth = rangeEndMonth > thisMonth ? thisMonth : rangeEndMonth;

  const months = monthsBetween(range.from.slice(0, 7), rangeEndMonth).slice(-24); // keep the chart readable
  const trend = months.map((month) => ({
    month,
    label: monthLabel(month, "short"),
    total: sumAmounts(inRange.filter((e) => e.date.startsWith(month))),
    budget: budgets.find((b) => b.month === month && b.category === null)?.amount ?? null,
  }));

  const usage = budgetsWithUsage(expenses, budgets, budgetMonth);
  const budgetVsActual: BudgetComparison[] = usage.map((u) => ({
    label: u.category ?? "Overall",
    category: u.category,
    budget: u.amount,
    spent: u.spent,
    remaining: u.remaining,
    percentage: u.percentage,
    status: u.status,
  }));

  return {
    range,
    budgetMonth,
    totalExpenses: sumAmounts(inRange),
    monthExpenses: sumAmounts(expenses.filter((e) => e.date.startsWith(thisMonth))),
    totalTransactions: inRange.length,
    monthlyBudget: usage.find((u) => u.category === null) ?? null,
    trend,
    byCategory: summariseByCategory(inRange),
    budgetVsActual,
    recent: [...inRange].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)).slice(0, 5),
  };
}

export function buildMonthlyReport(expenses: Expense[], budgets: Budget[], month: string): MonthlyReport {
  const inMonth = expenses.filter((e) => e.date.startsWith(month));
  const totalSpent = sumAmounts(inMonth);
  const previousMonthTotal = sumAmounts(expenses.filter((e) => e.date.startsWith(addMonths(month, -1))));
  const usage = budgetsWithUsage(expenses, budgets, month);

  return {
    month,
    label: monthLabel(month),
    totalSpent,
    transactionCount: inMonth.length,
    averagePerTransaction: inMonth.length ? round2(totalSpent / inMonth.length) : 0,
    averagePerDay: round2(totalSpent / daysInMonth(month)),
    previousMonthTotal,
    changePercent: previousMonthTotal > 0 ? Math.round(((totalSpent - previousMonthTotal) / previousMonthTotal) * 100) : null,
    overallBudget: usage.find((u) => u.category === null) ?? null,
    byCategory: summariseByCategory(inMonth).map((row) => {
      const b = usage.find((u) => u.category === row.category);
      return { ...row, budget: b?.amount ?? null, utilization: b?.percentage ?? null, status: b?.status ?? null };
    }),
    byPaymentMethod: PAYMENT_METHODS.map((method) => {
      const items = inMonth.filter((e) => e.paymentMethod === method);
      return { method, total: sumAmounts(items), count: items.length };
    })
      .filter((r) => r.count > 0)
      .sort((a, b) => b.total - a.total),
    topExpenses: [...inMonth].sort((a, b) => b.amount - a.amount).slice(0, 5),
  };
}
