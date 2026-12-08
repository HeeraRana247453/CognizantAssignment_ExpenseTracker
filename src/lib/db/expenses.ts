import "server-only";
import { randomUUID } from "crypto";
import { withDb } from "@/lib/db/store";
import { CATEGORIES } from "@/lib/constants";
import type { CategorySummary, DashboardStats, Expense, ExpenseFilters, ExpenseInput } from "@/types";

// Every function takes `userId` first: ownership is enforced in the data layer,
// so no caller can accidentally read or change another user's expenses.

function sortExpenses(list: Expense[], sort: ExpenseFilters["sort"]): Expense[] {
  const byDateDesc = (a: Expense, b: Expense) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt);
  const sorters: Record<ExpenseFilters["sort"], (a: Expense, b: Expense) => number> = {
    date_desc: byDateDesc,
    date_asc: (a, b) => a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt),
    amount_desc: (a, b) => b.amount - a.amount,
    amount_asc: (a, b) => a.amount - b.amount,
  };
  return [...list].sort(sorters[sort]);
}

export function listExpenses(userId: string, filters: ExpenseFilters): Promise<Expense[]> {
  return withDb((db) => {
    const q = filters.q.toLowerCase();
    const matches = db.expenses.filter(
      (e) =>
        e.userId === userId &&
        (!q || e.title.toLowerCase().includes(q)) &&
        (!filters.category || e.category === filters.category) &&
        (!filters.from || e.date >= filters.from) &&
        (!filters.to || e.date <= filters.to),
    );
    return sortExpenses(matches, filters.sort);
  });
}

export function getExpense(userId: string, id: string): Promise<Expense | undefined> {
  return withDb((db) => db.expenses.find((e) => e.id === id && e.userId === userId));
}

export function createExpense(userId: string, input: ExpenseInput): Promise<Expense> {
  return withDb(
    (db) => {
      const now = new Date().toISOString();
      const expense: Expense = { id: randomUUID(), userId, createdAt: now, updatedAt: now, ...input };
      db.expenses.push(expense);
      return expense;
    },
    { write: true },
  );
}

export function updateExpense(userId: string, id: string, input: ExpenseInput): Promise<Expense | undefined> {
  return withDb(
    (db) => {
      const existing = db.expenses.find((e) => e.id === id && e.userId === userId);
      if (!existing) return undefined;
      Object.assign(existing, input, { updatedAt: new Date().toISOString() });
      return existing;
    },
    { write: true },
  );
}

export function deleteExpense(userId: string, id: string): Promise<boolean> {
  return withDb(
    (db) => {
      const index = db.expenses.findIndex((e) => e.id === id && e.userId === userId);
      if (index === -1) return false;
      db.expenses.splice(index, 1);
      return true;
    },
    { write: true },
  );
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function getDashboardStats(userId: string, now = new Date()): Promise<DashboardStats> {
  const monthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  return withDb((db) => {
    const mine = db.expenses.filter((e) => e.userId === userId);
    const totalExpenses = mine.reduce((sum, e) => sum + e.amount, 0);
    const monthExpenses = mine.filter((e) => e.date.startsWith(monthPrefix)).reduce((sum, e) => sum + e.amount, 0);

    const byCategory: CategorySummary[] = CATEGORIES.map((category) => {
      const items = mine.filter((e) => e.category === category);
      const total = items.reduce((sum, e) => sum + e.amount, 0);
      return {
        category,
        total: round2(total),
        count: items.length,
        percentage: totalExpenses > 0 ? Math.round((total / totalExpenses) * 100) : 0,
      };
    }).sort((a, b) => b.total - a.total);

    return {
      totalExpenses: round2(totalExpenses),
      monthExpenses: round2(monthExpenses),
      totalTransactions: mine.length,
      byCategory,
      recent: sortExpenses(mine, "date_desc").slice(0, 5),
    };
  });
}
