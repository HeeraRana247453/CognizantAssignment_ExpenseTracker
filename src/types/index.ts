import type { CATEGORIES, PAYMENT_METHODS, SORT_OPTIONS } from "@/lib/constants";

export type Category = (typeof CATEGORIES)[number];
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
export type SortOption = (typeof SORT_OPTIONS)[number]["value"];

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

/** User shape that is safe to send to the browser. */
export type PublicUser = Omit<User, "passwordHash">;

export interface Expense {
  id: string;
  userId: string;
  title: string;
  amount: number;
  category: Category;
  /** ISO calendar date, `YYYY-MM-DD`. */
  date: string;
  description: string;
  paymentMethod: PaymentMethod;
  createdAt: string;
  updatedAt: string;
}

export type ExpenseInput = Omit<Expense, "id" | "userId" | "createdAt" | "updatedAt">;

export interface ExpenseFilters {
  q: string;
  category: Category | "";
  from: string;
  to: string;
  sort: SortOption;
}

export interface CategorySummary {
  category: Category;
  total: number;
  count: number;
  percentage: number;
}

export interface DashboardStats {
  totalExpenses: number;
  monthExpenses: number;
  totalTransactions: number;
  byCategory: CategorySummary[];
  recent: Expense[];
}

export type FieldErrors = Record<string, string[] | undefined>;

export interface ApiSuccess<T> {
  data: T;
}
export interface ApiFailure {
  error: string;
  fieldErrors?: FieldErrors;
}
