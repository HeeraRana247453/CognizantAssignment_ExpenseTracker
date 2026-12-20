import "server-only";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { formatCurrencyPlain, formatDate } from "@/lib/format";
import type { MonthlyReport } from "@/types";

const BRAND: [number, number, number] = [15, 107, 92];

// jspdf-autotable records where the last table ended on the document object.
interface DocWithTable extends jsPDF {
  lastAutoTable?: { finalY: number };
}

/** Builds the monthly report PDF on the server and returns it as a Buffer. */
export function buildMonthlyReportPdf(report: MonthlyReport, userName: string): Buffer {
  const doc: DocWithTable = new jsPDF({ unit: "mm", format: "a4" });
  const money = formatCurrencyPlain;
  const margin = 14;

  doc.setFont("helvetica", "bold").setFontSize(20).setTextColor(...BRAND);
  doc.text("Ledgerly - Monthly Expense Report", margin, 20);
  doc.setFont("helvetica", "normal").setFontSize(11).setTextColor(60);
  doc.text(`${report.label}  |  Prepared for ${userName}  |  Generated ${formatDate(new Date().toISOString().slice(0, 10))}`, margin, 27);

  const change =
    report.changePercent === null ? "n/a" : `${report.changePercent > 0 ? "+" : ""}${report.changePercent}% vs previous month`;
  autoTable(doc, {
    startY: 33,
    theme: "grid",
    head: [["Summary", ""]],
    body: [
      ["Total spent", `${money(report.totalSpent)} (${change})`],
      ["Transactions", String(report.transactionCount)],
      ["Average per transaction", money(report.averagePerTransaction)],
      ["Average per day", money(report.averagePerDay)],
      [
        "Overall budget",
        report.overallBudget
          ? `${money(report.overallBudget.amount)} - ${report.overallBudget.percentage}% used, ${money(report.overallBudget.remaining)} remaining`
          : "Not set",
      ],
    ],
    headStyles: { fillColor: BRAND },
    columnStyles: { 0: { fontStyle: "bold", cellWidth: 55 } },
  });

  autoTable(doc, {
    margin: { left: margin, right: margin },
    head: [["Category", "Spent", "Share", "Transactions", "Budget", "Used"]],
    body: report.byCategory.map((r) => [
      r.category,
      money(r.total),
      `${r.percentage}%`,
      String(r.count),
      r.budget === null ? "-" : money(r.budget),
      r.utilization === null ? "-" : `${r.utilization}%${r.status === "over" ? " (over)" : r.status === "warning" ? " (warning)" : ""}`,
    ]),
    headStyles: { fillColor: BRAND },
    startY: (doc.lastAutoTable?.finalY ?? 33) + 8,
  });

  if (report.byPaymentMethod.length > 0) {
    autoTable(doc, {
      head: [["Payment method", "Spent", "Transactions"]],
      body: report.byPaymentMethod.map((r) => [r.method, money(r.total), String(r.count)]),
      headStyles: { fillColor: BRAND },
      startY: (doc.lastAutoTable?.finalY ?? 33) + 8,
    });
  }

  if (report.topExpenses.length > 0) {
    autoTable(doc, {
      head: [["Top expenses", "Date", "Category", "Amount"]],
      body: report.topExpenses.map((e) => [e.title, formatDate(e.date), e.category, money(e.amount)]),
      headStyles: { fillColor: BRAND },
      startY: (doc.lastAutoTable?.finalY ?? 33) + 8,
    });
  }

  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i).setFontSize(9).setTextColor(130);
    doc.text(`Page ${i} of ${pages}`, 196, 290, { align: "right" });
  }
  return Buffer.from(doc.output("arraybuffer"));
}
