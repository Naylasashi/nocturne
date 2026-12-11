import path from "node:path";
import { neon } from "@neondatabase/serverless";
import postgres from "postgres";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";

const PGLITE_DATA_DIR = path.resolve(process.cwd(), ".local-pglite");

function isLocalPostgresUrl(url) {
  return /(^|@)(localhost|127\.0\.0\.1|\[::1\])(:|\/)/i.test(url);
}

function resolveDriver(url) {
  const explicit = (process.env.DATABASE_DRIVER || "").trim().toLowerCase();

  if (explicit === "pglite" || explicit === "postgres" || explicit === "neon") {
    return explicit;
  }

  if (!url) return "pglite";
  return isLocalPostgresUrl(url) ? "postgres" : "neon";
}

function buildPgliteQuery(strings, values) {
  let text = strings[0] || "";

  for (let index = 0; index < values.length; index += 1) {
    text += `$${index + 1}${strings[index + 1] || ""}`;
  }

  return { text, params: values };
}

/**
 * Returns the same tagged-template query surface for Neon (HTTP), a normal
 * PostgreSQL server (TCP), and the embedded PGlite database. Scripts use this
 * so `npm run db:migrate` and `npm run db:seed` work in every mode.
 */
export function createSql(url) {
  const driver = resolveDriver(url);

  if (driver === "pglite") {
    const db = new PGlite(PGLITE_DATA_DIR, { extensions: { pgcrypto } });

    const sql = async (strings, ...values) => {
      const { text, params } = buildPgliteQuery(strings, values);
      const result = await db.query(text, params);
      return result.rows;
    };

    sql.unsafe = async (text, params = []) => {
      const result = await db.query(text, params);
      return result.rows;
    };
    sql.end = () => db.close();

    return sql;
  }

  if (driver === "postgres") {
    if (!url) {
      throw new Error(
        "DATABASE_DRIVER is set to \"postgres\" but DATABASE_URL is empty.",
      );
    }

    const client = postgres(url, {
      max: 5,
      idle_timeout: 20,
      connect_timeout: 10,
      onnotice: () => {},
    });

    const sql = async (strings, ...values) => client(strings, ...values);
    sql.unsafe = (text, params = []) => client.unsafe(text, params);
    sql.end = () => client.end();

    return sql;
  }

  if (!url) {
    throw new Error(
      "DATABASE_URL is missing. Add it to .env.local or export it before running this script.",
    );
  }

  const client = neon(url);
  const sql = async (strings, ...values) => client(strings, ...values);
  sql.unsafe = (text, params = []) => client.query(text, params);
  sql.end = async () => {};

  return sql;
}
