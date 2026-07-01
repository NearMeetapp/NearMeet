import { NextResponse } from "next/server";

import { getDeployEnvironment } from "@/config/environments";
import { getVersionPayload } from "@/config/version";
import { checkDatabaseHealth } from "@/lib/db/health";
import { getPlatformHealth } from "@/lib/health/platform-health";
import { appMetrics } from "@/lib/monitoring/metrics";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  appMetrics.incrementHealthChecks();

  const [dbHealth, platform] = await Promise.all([
    checkDatabaseHealth(),
    getPlatformHealth(),
  ]);

  const status =
    platform.status === "unhealthy" || dbHealth.status === "unhealthy"
      ? "unhealthy"
      : platform.status === "degraded" || dbHealth.status === "degraded"
        ? "degraded"
        : "healthy";

  const httpStatus = status === "unhealthy" ? 503 : 200;

  return NextResponse.json(
    {
      status,
      service: "nearmeet",
      environment: getDeployEnvironment(),
      version: getVersionPayload(),
      database: dbHealth.database,
      prisma: dbHealth.prisma,
      services: platform.services,
      metrics: {
        ...appMetrics.snapshot(),
        database: dbHealth.metrics,
      },
      timestamp: new Date().toISOString(),
    },
    { status: httpStatus },
  );
}
