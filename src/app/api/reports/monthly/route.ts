import { getSession } from "@/lib/auth/session";
import { getMonthlyReport } from "@/lib/db/analytics";
import { parseMonthParam } from "@/lib/date";
import { ok, unauthorized } from "@/lib/api/responses";

export const dynamic = "force-dynamic";

/** GET /api/reports/monthly?month=YYYY-MM -> summary used by the report page. */
export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return unauthorized();

  const month = parseMonthParam(new URL(request.url).searchParams.get("month"));
  return ok(await getMonthlyReport(session.sub, month));
}
