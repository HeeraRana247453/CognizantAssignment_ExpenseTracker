export const CATEGORIES = ["Food", "Travel", "Shopping", "Bills", "Healthcare", "Others"] as const;

export const PAYMENT_METHODS = ["Cash", "Credit Card", "Debit Card", "UPI", "Net Banking"] as const;

export const SORT_OPTIONS = [
  { value: "date_desc", label: "Newest first" },
  { value: "date_asc", label: "Oldest first" },
  { value: "amount_desc", label: "Highest amount" },
  { value: "amount_asc", label: "Lowest amount" },
] as const;

export const PAGE_SIZES = [10, 20, 50] as const;
export const DEFAULT_PAGE_SIZE = 10;

export const SESSION_COOKIE = "session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

type CategoryName = (typeof CATEGORIES)[number];

/** Tailwind classes per category (full strings so Tailwind can detect them). */
export const CATEGORY_STYLES: Record<CategoryName, { badge: string; bar: string }> = {
  Food: { badge: "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300", bar: "bg-amber-500" },
  Travel: { badge: "bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300", bar: "bg-sky-500" },
  Shopping: { badge: "bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-500/20 dark:text-fuchsia-300", bar: "bg-fuchsia-500" },
  Bills: { badge: "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300", bar: "bg-rose-500" },
  Healthcare: { badge: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300", bar: "bg-emerald-500" },
  Others: { badge: "bg-slate-200 text-slate-700 dark:bg-slate-500/25 dark:text-slate-300", bar: "bg-slate-500" },
};

/** Hex colours for charts (SVG can't use Tailwind classes). */
export const CATEGORY_COLORS: Record<CategoryName, string> = {
  Food: "#f59e0b",
  Travel: "#0ea5e9",
  Shopping: "#d946ef",
  Bills: "#f43f5e",
  Healthcare: "#10b981",
  Others: "#64748b",
};

export const STATUS_COLORS = { ok: "#10b981", warning: "#f59e0b", over: "#ef4444" } as const;
