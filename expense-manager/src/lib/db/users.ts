import "server-only";
import { randomUUID } from "crypto";
import { withDb } from "@/lib/db/store";
import type { PublicUser, User } from "@/types";

export function toPublicUser({ passwordHash: _omit, ...user }: User): PublicUser {
  return user;
}

export function findUserByEmail(email: string): Promise<User | undefined> {
  return withDb((db) => db.users.find((u) => u.email === email));
}

export function findUserById(id: string): Promise<User | undefined> {
  return withDb((db) => db.users.find((u) => u.id === id));
}

/** Returns `null` when the email is already registered. */
export function createUser(input: Pick<User, "name" | "email" | "passwordHash">): Promise<User | null> {
  return withDb(
    (db) => {
      if (db.users.some((u) => u.email === input.email)) return null;
      const user: User = { id: randomUUID(), createdAt: new Date().toISOString(), ...input };
      db.users.push(user);
      return user;
    },
    { write: true },
  );
}
