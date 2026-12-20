import "server-only";
import { randomUUID } from "crypto";
import { withDb } from "@/lib/db/store";
import { budgetsWithUsage } from "@/lib/analytics";
import type { Budget, BudgetInput, BudgetWithUsage } from "@/types";

const isDuplicate = (all: Budget[], userId: string, input: BudgetInput, ignoreId?: string) =>
  all.some((b) => b.userId === userId && b.id !== ignoreId && b.month === input.month && b.category === input.category);

/** Budgets of one month, each with spent / remaining / percentage / status. */
export function listBudgetsWithUsage(userId: string, month: string): Promise<BudgetWithUsage[]> {
  return withDb((db) =>
    budgetsWithUsage(
      db.expenses.filter((e) => e.userId === userId),
      db.budgets.filter((b) => b.userId === userId),
      month,
    ),
  );
}

/** Returns `"duplicate"` if the user already has a budget for that month + category. */
export function createBudget(userId: string, input: BudgetInput): Promise<Budget | "duplicate"> {
  return withDb(
    (db) => {
      if (isDuplicate(db.budgets, userId, input)) return "duplicate" as const;
      const now = new Date().toISOString();
      const budget: Budget = { id: randomUUID(), userId, createdAt: now, updatedAt: now, ...input };
      db.budgets.push(budget);
      return budget;
    },
    { write: true },
  );
}

export function updateBudget(userId: string, id: string, input: BudgetInput): Promise<Budget | "duplicate" | undefined> {
  return withDb(
    (db) => {
      const existing = db.budgets.find((b) => b.id === id && b.userId === userId);
      if (!existing) return undefined;
      if (isDuplicate(db.budgets, userId, input, id)) return "duplicate" as const;
      Object.assign(existing, input, { updatedAt: new Date().toISOString() });
      return existing;
    },
    { write: true },
  );
}

export function deleteBudget(userId: string, id: string): Promise<boolean> {
  return withDb(
    (db) => {
      const index = db.budgets.findIndex((b) => b.id === id && b.userId === userId);
      if (index === -1) return false;
      db.budgets.splice(index, 1);
      return true;
    },
    { write: true },
  );
}
