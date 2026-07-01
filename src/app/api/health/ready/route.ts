import { NextResponse } from "next/server";

import { getDeployEnvironment } from "@/config/environments";
import { isReady } from "@/lib/health/platform-health";
import { appMetrics } from "@/lib/monitoring/metrics";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Readiness — ready to accept traffic (database required). */
export async function GET() {
  appMetrics.incrementHealthChecks();
  const ready = await isReady();

  return NextResponse.json(
    {
      status: ready ? "ready" : "not_ready",
      service: "nearmeet",
      environment: getDeployEnvironment(),
      timestamp: new Date().toISOString(),
    },
    { status: ready ? 200 : 503 },
  );
}
