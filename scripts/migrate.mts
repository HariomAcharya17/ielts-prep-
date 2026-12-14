// Applies the SQL migrations in ./drizzle over the direct (unpooled) Neon connection.
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { connect } from "../src/db/connect";

const { db, close } = connect(process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL);
await migrate(db, { migrationsFolder: "./drizzle" });
await close();
console.log("Migrations applied.");
