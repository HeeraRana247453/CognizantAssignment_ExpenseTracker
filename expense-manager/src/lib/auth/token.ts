import { jwtVerify, SignJWT } from "jose";
import { SESSION_MAX_AGE_SECONDS } from "@/lib/constants";

/**
 * JWT helpers. Deliberately free of `server-only`/`next/headers` imports so the
 * same code can run in middleware (Edge runtime) and in Node route handlers.
 */
export interface SessionPayload {
  sub: string;
  name: string;
  email: string;
}

const secretKey = (): Uint8Array => {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) throw new Error("AUTH_SECRET is missing or too short.");
  return new TextEncoder().encode(secret);
};

export function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ name: payload.name, email: payload.email })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(secretKey());
}

export async function verifySessionToken(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), { algorithms: ["HS256"] });
    if (!payload.sub || typeof payload.name !== "string" || typeof payload.email !== "string") return null;
    return { sub: payload.sub, name: payload.name, email: payload.email };
  } catch {
    return null;
  }
}
