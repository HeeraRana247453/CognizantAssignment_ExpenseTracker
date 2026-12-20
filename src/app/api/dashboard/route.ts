import { getSession } from "@/lib/auth/session";
import { getDashboardData } from "@/lib/db/analytics";
import { parseRange } from "@/lib/date";
import { searchParamsToRaw } from "@/lib/expenses/filters";
import { ok, unauthorized } from "@/lib/api/responses";

export const dynamic = "force-dynamic";

/** GET /api/dashboard?from=YYYY-MM-DD&to=YYYY-MM-DD (defaults to the last 6 months) */
export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return unauthorized();

  const range = parseRange(searchParamsToRaw(new URL(request.url).searchParams));
  return ok(await getDashboardData(session.sub, range));
}
