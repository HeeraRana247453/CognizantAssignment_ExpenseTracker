import type { Metadata } from "next";
import { Download, FileText } from "lucide-react";
import { MonthPicker } from "@/components/MonthPicker";
import { PrintButton } from "@/components/PrintButton";
import { StatCard } from "@/components/StatCard";
import { buttonClass } from "@/components/ui/Button";
import { requireSession } from "@/lib/auth/session";
import { endOfMonth, parseMonthParam, startOfMonth } from "@/lib/date";
import { formatCurrency, formatDate } from "@/lib/format";
import { fetchMonthlyReport } from "@/lib/server-api";
import type { BudgetStatus } from "@/types";

export const metadata: Metadata = { title: "Reports", description: "Monthly expense summary with CSV, PDF and print options." };

const statusText: Record<BudgetStatus, string> = { ok: "", warning: " ⚠ near limit", over: " ⚠ over budget" };

const th = "px-3 py-2 text-left font-medium text-muted";
const td = "px-3 py-2 tabular-nums";

export default async function ReportsPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  const month = parseMonthParam((await searchParams).month);
  const [report, session] = await Promise.all([fetchMonthlyReport(month), requireSession()]);
  const csvHref = `/api/expenses/export?from=${startOfMonth(month)}&to=${endOfMonth(month)}&sort=date_asc`;
  const change = report.changePercent;

  return (
    <div className="space-y-6">
      {/* Controls are hidden when printing */}
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <h1 className="text-2xl font-semibold">Reports</h1>
        <MonthPicker month={month} />
      </div>
      <div className="flex flex-wrap gap-2 print:hidden">
        <a href={csvHref} download className={buttonClass("secondary")}>
          <Download className="size-4" aria-hidden /> Export CSV
        </a>
        <a href={`/api/reports/pdf?month=${month}`} download className={buttonClass("secondary")}>
          <FileText className="size-4" aria-hidden /> Download PDF
        </a>
        <PrintButton />
      </div>

      <article className="space-y-6" aria-labelledby="report-title">
        <header>
          <h2 id="report-title" className="text-xl font-semibold">
            Monthly expense report – {report.label}
          </h2>
          <p className="text-sm text-muted">
            Prepared for {session.name} · generated {formatDate(new Date().toISOString().slice(0, 10))}
          </p>
        </header>

        <section aria-label="Summary" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total spent"
            value={formatCurrency(report.totalSpent)}
            hint={change === null ? "No spending last month" : `${change > 0 ? "+" : ""}${change}% vs previous month`}
          />
          <StatCard label="Transactions" value={String(report.transactionCount)} hint={`Avg ${formatCurrency(report.averagePerTransaction)} each`} />
          <StatCard label="Average per day" value={formatCurrency(report.averagePerDay)} />
          <StatCard
            label="Overall budget"
            value={report.overallBudget ? `${report.overallBudget.percentage}% used` : "Not set"}
            hint={report.overallBudget ? `${formatCurrency(report.overallBudget.remaining)} remaining of ${formatCurrency(report.overallBudget.amount)}` : undefined}
          />
        </section>

        {report.transactionCount === 0 ? (
          <p className="rounded-lg border border-dashed border-line-strong p-8 text-center text-muted">No expenses recorded for {report.label}.</p>
        ) : (
          <>
            <section aria-labelledby="by-category" className="break-inside-avoid">
              <h3 id="by-category" className="mb-2 text-lg font-semibold">
                By category
              </h3>
              <div className="overflow-x-auto rounded-lg border border-line bg-surface">
                <table className="w-full text-sm">
                  <thead className="border-b border-line">
                    <tr>
                      <th className={th}>Category</th>
                      <th className={`${th} text-right`}>Spent</th>
                      <th className={`${th} text-right`}>Share</th>
                      <th className={`${th} text-right`}>Count</th>
                      <th className={`${th} text-right`}>Budget</th>
                      <th className={`${th} text-right`}>Used</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {report.byCategory.map((r) => (
                      <tr key={r.category}>
                        <td className="px-3 py-2 font-medium">{r.category}</td>
                        <td className={`${td} text-right`}>{formatCurrency(r.total)}</td>
                        <td className={`${td} text-right`}>{r.percentage}%</td>
                        <td className={`${td} text-right`}>{r.count}</td>
                        <td className={`${td} text-right`}>{r.budget === null ? "–" : formatCurrency(r.budget)}</td>
                        <td className={`${td} text-right`}>
                          {r.utilization === null ? "–" : `${r.utilization}%`}
                          {r.status ? statusText[r.status] : ""}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <div className="grid gap-6 lg:grid-cols-2">
              <section aria-labelledby="by-payment" className="break-inside-avoid">
                <h3 id="by-payment" className="mb-2 text-lg font-semibold">
                  By payment method
                </h3>
                <div className="overflow-x-auto rounded-lg border border-line bg-surface">
                  <table className="w-full text-sm">
                    <thead className="border-b border-line">
                      <tr>
                        <th className={th}>Method</th>
                        <th className={`${th} text-right`}>Spent</th>
                        <th className={`${th} text-right`}>Count</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {report.byPaymentMethod.map((r) => (
                        <tr key={r.method}>
                          <td className="px-3 py-2 font-medium">{r.method}</td>
                          <td className={`${td} text-right`}>{formatCurrency(r.total)}</td>
                          <td className={`${td} text-right`}>{r.count}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section aria-labelledby="top" className="break-inside-avoid">
                <h3 id="top" className="mb-2 text-lg font-semibold">
                  Top expenses
                </h3>
                <div className="overflow-x-auto rounded-lg border border-line bg-surface">
                  <table className="w-full text-sm">
                    <thead className="border-b border-line">
                      <tr>
                        <th className={th}>Title</th>
                        <th className={th}>Date</th>
                        <th className={`${th} text-right`}>Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {report.topExpenses.map((e) => (
                        <tr key={e.id}>
                          <td className="px-3 py-2 font-medium">{e.title}</td>
                          <td className={td}>{formatDate(e.date)}</td>
                          <td className={`${td} text-right`}>{formatCurrency(e.amount)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          </>
        )}
      </article>
    </div>
  );
}
