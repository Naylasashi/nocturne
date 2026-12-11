import { neon } from "@neondatabase/serverless";
import postgres from "postgres";
import path from "node:path";
import type { PGlite } from "@electric-sql/pglite";

type Row = Record<string, unknown>;

/**
 * A small query surface shared by every supported database driver:
 * Neo's HTTP driver (production/Vercel), a regular PostgreSQL server, and
 * PGlite (embedded PostgreSQL for local development). All of them expose
 * tagged-template queries and a parameterised `.query()` method.
 */
export interface SqlClient {
  (
    strings: TemplateStringsArray,
    ...values: unknown[]
  ): Promise<Row[]>;
  query(text: string, params?: unknown[]): Promise<Row[]>;
}

interface NeonLikeClient {
  (
    strings: TemplateStringsArray,
    ...values: unknown[]
  ): Promise<Row[]>;
  query(text: string, params?: unknown[]): Promise<Row[]>;
}

interface PostgresLikeClient {
  (
    strings: TemplateStringsArray,
    ...values: unknown[]
  ): Promise<Row[]>;
  unsafe(text: string, params?: unknown[]): Promise<Row[]>;
}

const globalForDb = globalThis as unknown as {
  __nocturneSql?: SqlClient;
  __nocturnePglite?: Promise<PGlite>;
};

const PLACEHOLDER_URL = "postgresql://USER:PASSWORD@ep-xxxx";
const PGLITE_DATA_DIR = path.join(process.cwd(), ".local-pglite");

type Driver = "neon" | "postgres" | "pglite";

function isLocalPostgresUrl(url: string) {
  return /(^|@)(localhost|127\.0\.0\.1|\[::1\])(:|\/)/i.test(url);
}

/**
 * Resolve which driver to use.
 *
 * - `DATABASE_DRIVER` wins when it is set to a known value.
 * - An empty `DATABASE_URL` means local development, which defaults to the
 *   embedded PGlite database so the app works without installing PostgreSQL.
 * - A localhost URL selects a normal PostgreSQL server.
 * - Anything else is treated as hosted Neon.
 */
function resolveDriver(url: string | undefined): Driver {
  const explicit = process.env.DATABASE_DRIVER?.trim().toLowerCase();

  if (explicit === "pglite" || explicit === "postgres" || explicit === "neon") {
    return explicit;
  }

  if (!url) {
    // Never fall back to an ephemeral embedded database on a hosted deployment.
    return process.env.VERCEL ? "neon" : "pglite";
  }

  return isLocalPostgresUrl(url) ? "postgres" : "neon";
}

function buildPgliteQuery(
  strings: TemplateStringsArray,
  values: unknown[],
): { text: string; params: unknown[] } {
  let text = strings[0] ?? "";

  for (let index = 0; index < values.length; index += 1) {
    text += `$${index + 1}${strings[index + 1] ?? ""}`;
  }

  return { text, params: values };
}

function createNeonClient(url: string): SqlClient {
  const neonSql = neon(url) as unknown as NeonLikeClient;

  const sql = (async (
    strings: TemplateStringsArray,
    ...values: unknown[]
  ) => neonSql(strings, ...values)) as SqlClient;

  sql.query = (text: string, params: unknown[] = []) =>
    neonSql.query(text, params);

  return sql;
}

function createPostgresClient(url: string): SqlClient {
  const pg = postgres(url, {
    max: 5,
    idle_timeout: 20,
    connect_timeout: 10,
    onnotice: () => {},
  }) as unknown as PostgresLikeClient;

  const sql = (async (
    strings: TemplateStringsArray,
    ...values: unknown[]
  ) => pg(strings, ...values)) as SqlClient;

  sql.query = (text: string, params: unknown[] = []) =>
    pg.unsafe(text, params);

  return sql;
}

async function loadPglite(): Promise<PGlite> {
  if (!globalForDb.__nocturnePglite) {
    globalForDb.__nocturnePglite = (async () => {
      // Imported lazily so hosted deployments never load the WASM build.
      const [{ PGlite }, { pgcrypto }] = await Promise.all([
        import("@electric-sql/pglite"),
        import("@electric-sql/pglite/contrib/pgcrypto"),
      ]);

      return new PGlite(PGLITE_DATA_DIR, {
        extensions: { pgcrypto },
      });
    })();
  }

  return globalForDb.__nocturnePglite;
}

function createPgliteClient(): SqlClient {
  const sql = (async (
    strings: TemplateStringsArray,
    ...values: unknown[]
  ) => {
    const db = await loadPglite();
    const { text, params } = buildPgliteQuery(strings, values);
    const result = await db.query(text, params);
    return result.rows as Row[];
  }) as SqlClient;

  sql.query = async (text: string, params: unknown[] = []) => {
    const db = await loadPglite();
    const result = await db.query(text, params);
    return result.rows as Row[];
  };

  return sql;
}

export function getSql(): SqlClient {
  const url = process.env.DATABASE_URL?.trim();
  const driver = resolveDriver(url);

  if (driver !== "pglite" && (!url || url.includes(PLACEHOLDER_URL))) {
    throw new Error(
      "DATABASE_URL is not configured. Add your database connection string to .env.local or the Vercel project environment variables.",
    );
  }

  if (!globalForDb.__nocturneSql) {
    globalForDb.__nocturneSql =
      driver === "pglite"
        ? createPgliteClient()
        : driver === "postgres"
          ? createPostgresClient(url as string)
          : createNeonClient(url as string);
  }

  return globalForDb.__nocturneSql;
}

export function isDatabaseConfigured() {
  const url = process.env.DATABASE_URL?.trim();
  const driver = resolveDriver(url);

  if (driver === "pglite") return true;
  return Boolean(url && !url.includes(PLACEHOLDER_URL));
}
