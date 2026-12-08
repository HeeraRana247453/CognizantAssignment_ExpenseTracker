import { getSession } from "@/lib/auth/session";
import { deleteExpense, getExpense, updateExpense } from "@/lib/db/expenses";
import { notFound, ok, readJson, unauthorized, validationFail } from "@/lib/api/responses";
import { expenseSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

// A missing expense and someone else's expense both return 404, so IDs cannot be probed.

export async function GET(_request: Request, { params }: Context) {
  const session = await getSession();
  if (!session) return unauthorized();

  const expense = await getExpense(session.sub, (await params).id);
  return expense ? ok(expense) : notFound("Expense");
}

export async function PUT(request: Request, { params }: Context) {
  const session = await getSession();
  if (!session) return unauthorized();

  const parsed = expenseSchema.safeParse(await readJson(request));
  if (!parsed.success) return validationFail(parsed.error);

  const expense = await updateExpense(session.sub, (await params).id, parsed.data);
  return expense ? ok(expense) : notFound("Expense");
}

export async function DELETE(_request: Request, { params }: Context) {
  const session = await getSession();
  if (!session) return unauthorized();

  const deleted = await deleteExpense(session.sub, (await params).id);
  return deleted ? ok({ deleted: true }) : notFound("Expense");
}
