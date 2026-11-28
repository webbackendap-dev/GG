import { defineConfig } from "drizzle-kit";

// Migrations are generated from src/db/schema.ts into /drizzle.
// `npm run db:generate` needs no database; `npm run db:migrate` needs DATABASE_URL.
// Migrations prefer Neon's direct (non-pooled) connection: PgBouncer's transaction
// mode can break session state that migrations rely on.
export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url: process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || "" },
  strict: true,
});
