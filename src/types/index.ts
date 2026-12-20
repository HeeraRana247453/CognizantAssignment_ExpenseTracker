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
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export type ExpenseInput = Omit<Expense, "id" | "userId" | "createdAt" | "updatedAt">;

/** A monthly budget. `category: null` means the overall budget for the whole month. */
export interface Budget {
  id: string;
  userId: string;
  /** `YYYY-MM` */
  month: string;
  category: Category | null;
  amount: number;
  createdAt: string;
  updatedAt: string;
}

export type BudgetInput = Pick<Budget, "month" | "category" | "amount">;
export type BudgetStatus = "ok" | "warning" | "over";

export interface BudgetWithUsage extends Budget {
  spent: number;
  /** Negative when over budget. */
  remaining: number;
  /** Can exceed 100. */
  percentage: number;
  status: BudgetStatus;
}

export interface ExpenseFilters {
  q: string;
  categories: Category[];
  from: string;
  to: string;
  minAmount: number | null;
  maxAmount: number | null;
  sort: SortOption;
  page: number;
  pageSize: number;
}

export interface ExpensePage {
  items: Expense[];
  total: number;
  /** Sum of all matching expenses (not just this page). */
  totalAmount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface CategorySummary {
  category: Category;
  total: number;
  count: number;
  percentage: number;
}

export interface MonthlyTrendPoint {
  month: string;
  label: string;
  total: number;
  /** Overall monthly budget for that month, if one was set. */
  budget: number | null;
}

export interface BudgetComparison {
  label: string;
  category: Category | null;
  budget: number;
  spent: number;
  remaining: number;
  percentage: number;
  status: BudgetStatus;
}

export interface DashboardRange {
  from: string;
  to: string;
}

export interface DashboardData {
  range: DashboardRange;
  /** Month used for "budget vs actual" (the last month of the range, never in the future). */
  budgetMonth: string;
  totalExpenses: number;
  monthExpenses: number;
  totalTransactions: number;
  monthlyBudget: BudgetWithUsage | null;
  trend: MonthlyTrendPoint[];
  byCategory: CategorySummary[];
  budgetVsActual: BudgetComparison[];
  recent: Expense[];
}

export interface ReportCategoryRow extends CategorySummary {
  budget: number | null;
  utilization: number | null;
  status: BudgetStatus | null;
}

export interface MonthlyReport {
  month: string;
  label: string;
  totalSpent: number;
  transactionCount: number;
  averagePerTransaction: number;
  averagePerDay: number;
  previousMonthTotal: number;
  /** Percent change vs previous month; `null` if there was no spending last month. */
  changePercent: number | null;
  overallBudget: BudgetWithUsage | null;
  byCategory: ReportCategoryRow[];
  byPaymentMethod: { method: PaymentMethod; total: number; count: number }[];
  topExpenses: Expense[];
}

export type FieldErrors = Record<string, string[] | undefined>;

export interface ApiSuccess<T> {
  data: T;
}
export interface ApiFailure {
  error: string;
  fieldErrors?: FieldErrors;
}
