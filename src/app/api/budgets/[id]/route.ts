import { getSession } from "@/lib/auth/session";
import { deleteBudget, updateBudget } from "@/lib/db/budgets";
import { conflict, notFound, ok, readJson, unauthorized, validationFail } from "@/lib/api/responses";
import { budgetSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Context) {
  const session = await getSession();
  if (!session) return unauthorized();

  const parsed = budgetSchema.safeParse(await readJson(request));
  if (!parsed.success) return validationFail(parsed.error);

  const result = await updateBudget(session.sub, (await params).id, parsed.data);
  if (result === undefined) return notFound("Budget");
  if (result === "duplicate") return conflict("A budget for this month and category already exists.", { category: ["Already has a budget this month"] });
  return ok(result);
}

export async function DELETE(_request: Request, { params }: Context) {
  const session = await getSession();
  if (!session) return unauthorized();

  return (await deleteBudget(session.sub, (await params).id)) ? ok({ deleted: true }) : notFound("Budget");
}
