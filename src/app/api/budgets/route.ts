import { getSession } from "@/lib/auth/session";
import { createBudget, listBudgetsWithUsage } from "@/lib/db/budgets";
import { parseMonthParam } from "@/lib/date";
import { conflict, ok, readJson, unauthorized, validationFail } from "@/lib/api/responses";
import { budgetSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

/** GET /api/budgets?month=YYYY-MM -> budgets of that month with spent / remaining / status. */
export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return unauthorized();

  const month = parseMonthParam(new URL(request.url).searchParams.get("month"));
  return ok(await listBudgetsWithUsage(session.sub, month));
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return unauthorized();

  const parsed = budgetSchema.safeParse(await readJson(request));
  if (!parsed.success) return validationFail(parsed.error);

  const result = await createBudget(session.sub, parsed.data);
  if (result === "duplicate") return conflict("A budget for this month and category already exists.", { category: ["Already has a budget this month"] });
  return ok(result, 201);
}
