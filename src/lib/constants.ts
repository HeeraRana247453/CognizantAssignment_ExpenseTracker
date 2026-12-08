export const CATEGORIES = ["Food", "Travel", "Shopping", "Bills", "Healthcare", "Others"] as const;

export const PAYMENT_METHODS = ["Cash", "Credit Card", "Debit Card", "UPI", "Net Banking"] as const;

export const SORT_OPTIONS = [
  { value: "date_desc", label: "Newest first" },
  { value: "date_asc", label: "Oldest first" },
  { value: "amount_desc", label: "Highest amount" },
  { value: "amount_asc", label: "Lowest amount" },
] as const;

export const SESSION_COOKIE = "session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

/** Tailwind classes per category (kept as full strings so Tailwind can detect them). */
export const CATEGORY_STYLES: Record<(typeof CATEGORIES)[number], { badge: string; bar: string }> = {
  Food: { badge: "bg-amber-100 text-amber-800", bar: "bg-amber-500" },
  Travel: { badge: "bg-sky-100 text-sky-800", bar: "bg-sky-500" },
  Shopping: { badge: "bg-fuchsia-100 text-fuchsia-800", bar: "bg-fuchsia-500" },
  Bills: { badge: "bg-rose-100 text-rose-800", bar: "bg-rose-500" },
  Healthcare: { badge: "bg-emerald-100 text-emerald-800", bar: "bg-emerald-500" },
  Others: { badge: "bg-slate-200 text-slate-700", bar: "bg-slate-500" },
};
