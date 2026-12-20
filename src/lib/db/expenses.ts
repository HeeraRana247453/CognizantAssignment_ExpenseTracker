import "server-only";
import { randomUUID } from "crypto";
import { withDb } from "@/lib/db/store";
import { round2 } from "@/lib/analytics";
import type { Expense, ExpenseFilters, ExpenseInput, ExpensePage } from "@/types";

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

function matching(all: Expense[], userId: string, f: ExpenseFilters): Expense[] {
  const q = f.q.toLowerCase();
  const found = all.filter(
    (e) =>
      e.userId === userId &&
      (!q || e.title.toLowerCase().includes(q)) &&
      (f.categories.length === 0 || f.categories.includes(e.category)) &&
      (!f.from || e.date >= f.from) &&
      (!f.to || e.date <= f.to) &&
      (f.minAmount === null || e.amount >= f.minAmount) &&
      (f.maxAmount === null || e.amount <= f.maxAmount),
  );
  return sortExpenses(found, f.sort);
}

export function listExpenses(userId: string, filters: ExpenseFilters): Promise<ExpensePage> {
  return withDb((db) => {
    const all = matching(db.expenses, userId, filters);
    const totalPages = Math.max(1, Math.ceil(all.length / filters.pageSize));
    const page = Math.min(filters.page, totalPages); // out-of-range pages snap to the last page
    const start = (page - 1) * filters.pageSize;
    return {
      items: all.slice(start, start + filters.pageSize),
      total: all.length,
      totalAmount: round2(all.reduce((sum, e) => sum + e.amount, 0)),
      page,
      pageSize: filters.pageSize,
      totalPages,
    };
  });
}

/** Every match, ignoring pagination (used by CSV export). */
export function listAllExpenses(userId: string, filters: ExpenseFilters): Promise<Expense[]> {
  return withDb((db) => matching(db.expenses, userId, filters));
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
