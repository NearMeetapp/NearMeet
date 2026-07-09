import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// Load .env without dotenv package
const envPath = resolve(process.cwd(), ".env");
for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) continue;
  const eq = trimmed.indexOf("=");
  if (eq === -1) continue;
  const key = trimmed.slice(0, eq).trim();
  let val = trimmed.slice(eq + 1).trim();
  if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
    val = val.slice(1, -1);
  }
  if (!process.env[key]) process.env[key] = val;
}

import { resolveEnv, createAdminClient } from "@supabase/server/core";
import { isSupabaseConfigured } from "../../src/lib/supabase/env";

async function main() {
  console.log("--- Supabase SDK ---");
  console.log("isSupabaseConfigured:", isSupabaseConfigured());
  const envResult = resolveEnv();
  if (envResult.error) {
    console.log("resolveEnv: FAIL -", envResult.error.message);
    process.exit(1);
  }
  console.log("resolveEnv: OK");
  console.log("project URL:", envResult.data.url);

  const admin = createAdminClient();
  const { error } = await admin.auth.admin.listUsers({ page: 1, perPage: 1 });
  if (error) {
    console.log("admin client: FAIL -", error.message);
    process.exit(1);
  }
  console.log("admin client: OK (auth API reachable)");

  console.log("\n--- Database (Prisma) ---");
  const dbUrl = process.env.DATABASE_URL ?? "";
  if (dbUrl.includes("localhost")) {
    console.log("DATABASE_URL: localhost (local Postgres, not Supabase cloud)");
  } else if (dbUrl.includes("supabase")) {
    console.log("DATABASE_URL: Supabase cloud");
  } else {
    console.log("DATABASE_URL: custom host");
  }

  const { prisma } = await import("../../src/lib/db/prisma");
  try {
    await prisma.$queryRaw`SELECT 1 as ok`;
    console.log("Prisma connection: OK");
  } catch (e) {
    console.log("Prisma connection: FAIL -", e instanceof Error ? e.message : e);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }

  console.log("\nAll checks passed.");
}

void main();
