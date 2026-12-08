import "server-only";

/** Path of the local JSON data store (see `lib/db/store.ts`). */
export const DATA_FILE = process.env.DATA_FILE ?? "data/db.json";
