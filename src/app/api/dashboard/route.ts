import { getSession } from "@/lib/auth/session";
import { getDashboardStats } from "@/lib/db/expenses";
import { ok, unauthorized } from "@/lib/api/responses";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getSession();
  if (!session) return unauthorized();
  return ok(await getDashboardStats(session.sub));
}
