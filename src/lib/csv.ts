import type { Expense } from "@/types";

/** Spreadsheet apps run text starting with = + - @ as formulas; prefix them with a quote. */
const neutralise = (v: string) => (/^[=+\-@\t\r]/.test(v) ? `'${v}` : v);
const cell = (v: string) => `"${neutralise(v).replace(/"/g, '""')}"`;

export function expensesToCsv(expenses: Expense[]): string {
  const header = ["Date", "Title", "Category", "Amount", "Payment Method", "Description", "Tags"].join(",");
  const rows = expenses.map((e) =>
    [cell(e.date), cell(e.title), cell(e.category), e.amount.toFixed(2), cell(e.paymentMethod), cell(e.description), cell(e.tags.join("; "))].join(","),
  );
  return [header, ...rows].join("\r\n");
}
