#!/usr/bin/env tsx
/**
 * Database backup utility — uses pg_dump when available.
 * For Supabase, prefer dashboard backups for production; this script supports local/dev.
 */
import { execSync } from "node:child_process";
import { mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const directUrl = process.env.DIRECT_URL ?? process.env.DATABASE_URL;

if (!directUrl) {
  console.error("DIRECT_URL or DATABASE_URL is required");
  process.exit(1);
}

const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
const backupDir = join(process.cwd(), "backups");
const outputFile = join(backupDir, `nearmeet-${timestamp}.sql`);

if (!existsSync(backupDir)) {
  mkdirSync(backupDir, { recursive: true });
}

try {
  execSync("pg_dump --version", { stdio: "ignore" });
} catch {
  console.error(
    "pg_dump not found. Install PostgreSQL client tools or use Supabase dashboard backups.",
  );
  console.error("See docs/database-setup.md for Supabase backup instructions.");
  process.exit(1);
}

console.info(`Backing up to ${outputFile}...`);

try {
  execSync(`pg_dump "${directUrl}" --no-owner --no-acl -f "${outputFile}"`, {
    stdio: "inherit",
  });
  console.info(`Backup complete: ${outputFile}`);
} catch (error) {
  console.error("Backup failed:", error);
  process.exit(1);
}
