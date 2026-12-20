import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { DATA_FILE } from "@/lib/env";
import type { Budget, Expense, User } from "@/types";

/**
 * Local development data store: a single JSON file.
 *
 * Everything else in the app talks to the repositories (`users.ts`, `expenses.ts`),
 * never to this file directly, so swapping in PostgreSQL/MongoDB later only
 * means re-implementing those two modules.
 */
interface Database {
  users: User[];
  expenses: Expense[];
  budgets: Budget[];
}

const filePath = path.resolve(process.cwd(), DATA_FILE);

// Serialises all reads/writes so concurrent requests cannot corrupt the file.
let queue: Promise<unknown> = Promise.resolve();

async function load(): Promise<Database> {
  try {
    const raw = JSON.parse(await fs.readFile(filePath, "utf8")) as Partial<Database>;
    // Lightweight migration: files written by Phase 1 have no budgets / tags.
    return {
      users: raw.users ?? [],
      expenses: (raw.expenses ?? []).map((e) => ({ ...e, tags: e.tags ?? [] })),
      budgets: raw.budgets ?? [],
    };
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return { users: [], expenses: [], budgets: [] };
    throw err;
  }
}

async function save(db: Database): Promise<void> {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 2), "utf8");
  await fs.rename(tmp, filePath); // atomic replace
}

export function withDb<T>(fn: (db: Database) => T | Promise<T>, options: { write?: boolean } = {}): Promise<T> {
  const run = queue.then(async () => {
    const db = await load();
    const result = await fn(db);
    if (options.write) await save(db);
    return result;
  });
  queue = run.catch(() => undefined);
  return run;
}
