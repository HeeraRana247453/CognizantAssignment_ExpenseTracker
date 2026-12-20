import { getSession } from "@/lib/auth/session";
import { createExpense, listExpenses } from "@/lib/db/expenses";
import { parseFilters, searchParamsToRaw } from "@/lib/expenses/filters";
import { ok, readJson, unauthorized, validationFail } from "@/lib/api/responses";
import { expenseSchema } from "@/lib/validators";

// Route Handlers that read cookies are dynamic; be explicit so they are never cached.
export const dynamic = "force-dynamic";

/** GET /api/expenses?q=&category=A&category=B&from=&to=&minAmount=&maxAmount=&sort=&page=&pageSize= */
export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return unauthorized();

  const filters = parseFilters(searchParamsToRaw(new URL(request.url).searchParams));
  return ok(await listExpenses(session.sub, filters));
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return unauthorized();

  const parsed = expenseSchema.safeParse(await readJson(request));
  if (!parsed.success) return validationFail(parsed.error);

  return ok(await createExpense(session.sub, parsed.data), 201);
}
