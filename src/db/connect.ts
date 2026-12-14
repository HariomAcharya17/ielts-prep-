// Opens the Neon database. Shared by the app and the scripts, so no Next.js-only imports.
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "./schema";

export function connect(url = process.env.DATABASE_URL) {
  if (!url) throw new Error("DATABASE_URL is not set. Run `neon env pull` or copy .env.example to .env.local.");
  // prepare: false keeps it compatible with Neon's pooled (PgBouncer) connection.
  const client = postgres(url, { prepare: false, max: Number(process.env.DATABASE_POOL_SIZE || 5) });
  return { db: drizzle(client, { schema }), close: () => client.end() };
}

export type DB = ReturnType<typeof connect>["db"];
