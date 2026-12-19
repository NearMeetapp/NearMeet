import "server-only";

import { getDatabaseRuntime, validateDatabaseEnv } from "./config";
import { getQueryMetricsSummary } from "./metrics";
import { connectWithRetry } from "./retry";
import { prisma } from "./prisma";

export interface DatabaseHealthResult {
  status: "healthy" | "degraded" | "unhealthy";
  database: {
    connected: boolean;
    latencyMs: number | null;
    migrationVersion: string | null;
    migrationCount: number;
  };
  prisma: {
    status: "ok" | "error";
    clientInitialized: boolean;
  };
  environment: {
    runtime: string;
    nodeEnv: string;
    validation: { valid: boolean; errors: string[] };
  };
  metrics: ReturnType<typeof getQueryMetricsSummary>;
  timestamp: string;
}

async function getMigrationInfo(): Promise<{
  version: string | null;
  count: number;
}> {
  try {
    const migrations = await prisma.$queryRaw<
      Array<{ migration_name: string; finished_at: Date | null }>
    >`
      SELECT migration_name, finished_at
      FROM "_prisma_migrations"
      WHERE finished_at IS NOT NULL
      ORDER BY finished_at DESC
      LIMIT 1
    `;

    const countResult = await prisma.$queryRaw<Array<{ count: bigint }>>`
      SELECT COUNT(*)::bigint AS count
      FROM "_prisma_migrations"
      WHERE finished_at IS NOT NULL
    `;

    return {
      version: migrations[0]?.migration_name ?? null,
      count: Number(countResult[0]?.count ?? 0),
    };
  } catch {
    return { version: null, count: 0 };
  }
}

export async function checkDatabaseHealth(): Promise<DatabaseHealthResult> {
  const envValidation = validateDatabaseEnv();
  let connected = false;
  let latencyMs: number | null = null;
  let migrationVersion: string | null = null;
  let migrationCount = 0;
  let prismaStatus: "ok" | "error" = "ok";

  try {
    const start = performance.now();
    const serverless = process.env.VERCEL === "1";
    await connectWithRetry(() => prisma.$queryRaw`SELECT 1`, {
      maxAttempts: serverless ? 2 : 5,
      baseDelayMs: serverless ? 100 : 200,
      maxDelayMs: serverless ? 400 : 8000,
    });
    latencyMs = Math.round(performance.now() - start);
    connected = true;

    const migrationInfo = await getMigrationInfo();
    migrationVersion = migrationInfo.version;
    migrationCount = migrationInfo.count;
  } catch (error) {
    prismaStatus = "error";
    console.error("[db] Health check failed:", error);
  }

  const status = connected
    ? latencyMs !== null && latencyMs > 1000
      ? "degraded"
      : "healthy"
    : "unhealthy";

  return {
    status,
    database: {
      connected,
      latencyMs,
      migrationVersion,
      migrationCount,
    },
    prisma: {
      status: prismaStatus,
      clientInitialized: !!prisma,
    },
    environment: {
      runtime: getDatabaseRuntime(),
      nodeEnv: process.env.NODE_ENV ?? "development",
      validation: envValidation,
    },
    metrics: getQueryMetricsSummary(),
    timestamp: new Date().toISOString(),
  };
}
