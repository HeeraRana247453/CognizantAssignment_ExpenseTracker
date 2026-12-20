import "server-only";
import { withDb } from "@/lib/db/store";
import { buildDashboard, buildMonthlyReport } from "@/lib/analytics";
import type { DashboardData, DashboardRange, MonthlyReport } from "@/types";

export function getDashboardData(userId: string, range: DashboardRange): Promise<DashboardData> {
  return withDb((db) =>
    buildDashboard(
      db.expenses.filter((e) => e.userId === userId),
      db.budgets.filter((b) => b.userId === userId),
      range,
    ),
  );
}

export function getMonthlyReport(userId: string, month: string): Promise<MonthlyReport> {
  return withDb((db) =>
    buildMonthlyReport(
      db.expenses.filter((e) => e.userId === userId),
      db.budgets.filter((b) => b.userId === userId),
      month,
    ),
  );
}
