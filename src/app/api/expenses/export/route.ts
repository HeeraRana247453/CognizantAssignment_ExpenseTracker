import { getSession } from "@/lib/auth/session";
import { expensesToCsv } from "@/lib/csv";
import { listAllExpenses } from "@/lib/db/expenses";
import { todayISO } from "@/lib/date";
import { parseFilters, searchParamsToRaw } from "@/lib/expenses/filters";
import { unauthorized } from "@/lib/api/responses";

export const dynamic = "force-dynamic";

/** GET /api/expenses/export?<same filters as the list> -> CSV download of ALL matching expenses. */
export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return unauthorized();

  const filters = parseFilters(searchParamsToRaw(new URL(request.url).searchParams));
  const csv = expensesToCsv(await listAllExpenses(session.sub, filters));

  return new Response(`\uFEFF${csv}`, {
    // BOM makes Excel open UTF-8 (e.g. the rupee sign in descriptions) correctly.
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="expenses-${todayISO()}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
