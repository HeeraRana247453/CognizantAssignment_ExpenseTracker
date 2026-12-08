import { destroySession } from "@/lib/auth/session";
import { ok } from "@/lib/api/responses";

export async function POST() {
  await destroySession();
  return ok({ loggedOut: true });
}
