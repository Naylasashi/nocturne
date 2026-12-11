import { rmSync } from "node:fs";
import { resolve } from "node:path";

const target = resolve(process.cwd(), ".local-pglite");

try {
  rmSync(target, { recursive: true, force: true });
  console.log(`Removed ${target}`);
  console.log("Run `npm run db:migrate` and `npm run db:seed` to rebuild it.");
} catch (error) {
  console.error(
    "Could not remove the local PGlite database. Stop `npm run dev` first, then retry.",
  );
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
