import { createSession } from "@/lib/auth/session";
import { verifyPassword } from "@/lib/auth/password";
import { findUserByEmail, toPublicUser } from "@/lib/db/users";
import { fail, ok, readJson, validationFail } from "@/lib/api/responses";
import { loginSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const parsed = loginSchema.safeParse(await readJson(request));
  if (!parsed.success) return validationFail(parsed.error);

  const user = await findUserByEmail(parsed.data.email);
  // Same message for unknown email and wrong password to avoid account enumeration.
  if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
    return fail("Incorrect email or password.", 401);
  }

  await createSession(user);
  return ok(toPublicUser(user));
}
