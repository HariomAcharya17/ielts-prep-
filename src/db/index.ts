import "server-only";
import { connect, type DB } from "./connect";
import * as schema from "./schema";

// One pool per server process, reused across hot reloads in development.
const g = globalThis as unknown as { __ieltsDb?: ReturnType<typeof connect> };
const conn = (g.__ieltsDb ??= connect());

export const db: DB = conn.db;
export { schema };

/** True when an insert hit a unique constraint (Postgres error 23505). */
export function isUniqueViolation(e: unknown): boolean {
  const err = e as { code?: string; cause?: { code?: string } } | null;
  return err?.code === "23505" || err?.cause?.code === "23505";
}
