import { createSession } from "@/lib/auth/session";
import { hashPassword } from "@/lib/auth/password";
import { createUser, toPublicUser } from "@/lib/db/users";
import { fail, ok, readJson, validationFail } from "@/lib/api/responses";
import { signupSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const parsed = signupSchema.safeParse(await readJson(request));
  if (!parsed.success) return validationFail(parsed.error);

  const { name, email, password } = parsed.data;
  const user = await createUser({ name, email, passwordHash: await hashPassword(password) });
  if (!user) return fail("An account with this email already exists.", 409, { email: ["Email already in use"] });

  await createSession(user);
  return ok(toPublicUser(user), 201);
}
