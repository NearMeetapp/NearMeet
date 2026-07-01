/**
 * Pre-flight checks before starting the application in production.
 * Usage: pnpm ops:startup-check
 */

import { execSync } from "node:child_process";

async function checkDatabase(): Promise<boolean> {
  try {
    const { PrismaClient } = await import("@prisma/client");
    const prisma = new PrismaClient();
    await prisma.$queryRaw`SELECT 1`;
    await prisma.$disconnect();
    return true;
  } catch (error) {
    console.error("[startup-check] Database unreachable:", error);
    return false;
  }
}

async function main() {
  console.log("[startup-check] Validating environment...");
  execSync("tsx scripts/ops/validate-env.ts --production", { stdio: "inherit" });

  console.log("[startup-check] Checking database connectivity...");
  const dbOk = await checkDatabase();
  if (!dbOk) process.exit(1);

  console.log("[startup-check] Ready to start");
}

main().catch((err) => {
  console.error("[startup-check] Failed:", err);
  process.exit(1);
});
