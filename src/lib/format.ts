const currency = process.env.NEXT_PUBLIC_CURRENCY ?? "INR";
const locale = process.env.NEXT_PUBLIC_LOCALE ?? "en-IN";

const currencyFormatter = new Intl.NumberFormat(locale, { style: "currency", currency });
// PDF fonts can't draw symbols such as "₹", so reports use the ISO code ("INR 1,250.50").
const plainFormatter = new Intl.NumberFormat(locale, { style: "currency", currency, currencyDisplay: "code" });
const compactFormatter = new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 });
const dateFormatter = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export const formatCurrency = (amount: number): string => currencyFormatter.format(amount);
export const formatCurrencyPlain = (amount: number): string => plainFormatter.format(amount).replace(/\u00a0/g, " ");
export const formatCompact = (amount: number): string => compactFormatter.format(amount);

/** Formats a `YYYY-MM-DD` string without timezone drift. */
export function formatDate(isoDate: string): string {
  return dateFormatter.format(new Date(`${isoDate}T00:00:00Z`));
}
