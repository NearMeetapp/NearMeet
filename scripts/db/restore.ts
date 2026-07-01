#!/usr/bin/env tsx
/**
 * Database restore utility — uses psql when available.
 * Usage: pnpm db:restore backups/nearmeet-2026-01-01.sql
 */
import { execSync } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

const inputFile = process.argv[2];

if (!inputFile) {
  console.error("Usage: pnpm db:restore <path-to-backup.sql>");
  process.exit(1);
}

const resolvedPath = resolve(process.cwd(), inputFile);

if (!existsSync(resolvedPath)) {
  console.error(`Backup file not found: ${resolvedPath}`);
  process.exit(1);
}

const directUrl = process.env.DIRECT_URL ?? process.env.DATABASE_URL;

if (!directUrl) {
  console.error("DIRECT_URL or DATABASE_URL is required");
  process.exit(1);
}

try {
  execSync("psql --version", { stdio: "ignore" });
} catch {
  console.error("psql not found. Install PostgreSQL client tools.");
  process.exit(1);
}

console.warn("This will restore data into the target database. Ensure you have a backup.");
console.info(`Restoring from ${resolvedPath}...`);

try {
  execSync(`psql "${directUrl}" -f "${resolvedPath}"`, { stdio: "inherit" });
  console.info("Restore complete.");
} catch (error) {
  console.error("Restore failed:", error);
  process.exit(1);
}
