/**
 * Verifies Prisma migrations are applied and schema is in sync.
 * Usage: pnpm ops:migration-check
 */

import { execSync } from "node:child_process";

function main() {
  console.log("[migration-check] Running prisma migrate status...");
  try {
    execSync("pnpm exec prisma migrate status", { stdio: "inherit" });
  } catch {
    console.error("[migration-check] Migration status check failed");
    process.exit(1);
  }

  console.log("[migration-check] Validating schema...");
  try {
    execSync("pnpm exec prisma validate", { stdio: "inherit" });
  } catch {
    console.error("[migration-check] Schema validation failed");
    process.exit(1);
  }

  console.log("[migration-check] All checks passed");
}

main();
