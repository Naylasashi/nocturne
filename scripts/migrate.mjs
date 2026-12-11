import "./load-env.mjs";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { createSql } from "./db-client.mjs";

const sql = createSql(process.env.DATABASE_URL);
const migrationsDir = join(process.cwd(), "database", "migrations");
const files = readdirSync(migrationsDir)
  .filter((file) => file.endsWith(".sql"))
  .sort();

if (files.length === 0) {
  console.log("No migration files found.");
  process.exit(0);
}

for (const file of files) {
  const content = readFileSync(join(migrationsDir, file), "utf8");
  console.log(`Applying ${file}...`);

  // Migrations in this project are plain SQL statements. Splitting on
  // semicolons is safe because no migration defines string literals with
  // semicolons inside procedural blocks.
  const statements = content
    .split(";")
    .map((statement) => statement.trim())
    .filter(Boolean);

  for (const statement of statements) {
    await sql.unsafe(statement);
  }

  console.log(`Applied ${file}`);
}

console.log("Database migration complete.");
await sql.end();
