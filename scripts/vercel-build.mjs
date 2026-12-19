/**
 * Vercel (and local) production build.
 * - Generates Prisma Client even when DATABASE_URL is not set yet.
 * - Applies migrations only when a real hosted Postgres URL is present.
 * - Then runs `next build`.
 */
import { spawnSync } from "node:child_process";

const PLACEHOLDER_URL =
  "postgresql://postgres:postgres@127.0.0.1:5432/nearmeet?schema=public";

function run(command, args, env) {
  const result = spawnSync(command, args, {
    stdio: "inherit",
    env,
    shell: process.platform === "win32",
  });

  if (result.error) {
    console.error(result.error);
    process.exit(1);
  }

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

function isRealDatabaseUrl(value) {
  if (!value) return false;
  const url = value.trim();
  if (!url.startsWith("postgresql://") && !url.startsWith("postgres://")) return false;
  if (url.includes("127.0.0.1") || url.includes("localhost")) return false;
  if (/PASSWORD|\[password\]|\[project-ref\]|PROJECT_REF/i.test(url)) return false;
  return true;
}

const databaseUrl = process.env.DATABASE_URL?.trim();
const directUrl = process.env.DIRECT_URL?.trim();
const generateEnv = {
  ...process.env,
  DATABASE_URL: databaseUrl || PLACEHOLDER_URL,
  DIRECT_URL: directUrl || databaseUrl || PLACEHOLDER_URL,
};

console.log("[build] Generating Prisma Client...");
run("pnpm", ["exec", "prisma", "generate"], generateEnv);

const migrateUrl = directUrl || databaseUrl;
const usesTransactionPooler = Boolean(migrateUrl && /:6543(\/|\?|$)/.test(migrateUrl));

if (process.env.SKIP_DB_MIGRATE === "true") {
  console.log("[build] SKIP_DB_MIGRATE=true — skipping prisma migrate deploy.");
} else if (!isRealDatabaseUrl(migrateUrl)) {
  console.log("[build] No hosted DATABASE_URL/DIRECT_URL — skipping prisma migrate deploy.");
  console.log("[build] Set both in Vercel, then redeploy, to create tables.");
} else if (usesTransactionPooler && !directUrl) {
  console.log("[build] DATABASE_URL uses the transaction pooler (port 6543).");
  console.log("[build] Set DIRECT_URL to the session pooler (port 5432) so migrations can run.");
} else {
  console.log("[build] Applying Prisma migrations...");
  run("pnpm", ["exec", "prisma", "migrate", "deploy"], {
    ...generateEnv,
    DATABASE_URL: databaseUrl || migrateUrl,
    DIRECT_URL: directUrl || migrateUrl,
  });
}

console.log("[build] Building Next.js...");
run("pnpm", ["exec", "next", "build"], process.env);
