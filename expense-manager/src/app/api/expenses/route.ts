import { getSession } from "@/lib/auth/session";
import { createExpense, listExpenses } from "@/lib/db/expenses";
import { parseFilters } from "@/lib/expenses/filters";
import { ok, readJson, unauthorized, validationFail } from "@/lib/api/responses";
import { expenseSchema } from "@/lib/validators";

// Route Handlers that read cookies are dynamic; be explicit so they are never cached.
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return unauthorized();

  const params = Object.fromEntries(new URL(request.url).searchParams);
  return ok(await listExpenses(session.sub, parseFilters(params)));
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return unauthorized();

  const parsed = expenseSchema.safeParse(await readJson(request));
  if (!parsed.success) return validationFail(parsed.error);

  return ok(await createExpense(session.sub, parsed.data), 201);
}
