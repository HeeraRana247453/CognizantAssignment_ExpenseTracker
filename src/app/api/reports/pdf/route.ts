import { getSession } from "@/lib/auth/session";
import { getMonthlyReport } from "@/lib/db/analytics";
import { parseMonthParam } from "@/lib/date";
import { buildMonthlyReportPdf } from "@/lib/pdf/monthly-report";
import { unauthorized } from "@/lib/api/responses";

export const dynamic = "force-dynamic";
export const runtime = "nodejs"; // jsPDF needs Node APIs

/** GET /api/reports/pdf?month=YYYY-MM -> downloadable PDF report. */
export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return unauthorized();

  const month = parseMonthParam(new URL(request.url).searchParams.get("month"));
  const pdf = buildMonthlyReportPdf(await getMonthlyReport(session.sub, month), session.name);

  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="expense-report-${month}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
