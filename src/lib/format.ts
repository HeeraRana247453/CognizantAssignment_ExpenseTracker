const currency = process.env.NEXT_PUBLIC_CURRENCY ?? "INR";
const locale = process.env.NEXT_PUBLIC_LOCALE ?? "en-IN";

const currencyFormatter = new Intl.NumberFormat(locale, { style: "currency", currency });
const dateFormatter = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export function formatCurrency(amount: number): string {
  return currencyFormatter.format(amount);
}

/** Formats a `YYYY-MM-DD` string without timezone drift. */
export function formatDate(isoDate: string): string {
  return dateFormatter.format(new Date(`${isoDate}T00:00:00Z`));
}

export function todayISO(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
