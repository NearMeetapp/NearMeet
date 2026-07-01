import { prisma } from "@/lib/db";
import { getCacheProvider } from "@/infrastructure/cache/provider";
import { globalQueue } from "@/infrastructure/queue/provider";
import { appMetrics } from "@/lib/monitoring/metrics";
import { getPlatformHealth } from "@/lib/health/platform-health";
import { PRIMARY_REGION, selectNearestRegion } from "@/infrastructure/cloud/regions";

const configStore = new Map<string, unknown>();

export async function loadRuntimeConfig() {
  try {
    const rows = await prisma.runtimeConfiguration.findMany();
    for (const row of rows) {
      configStore.set(row.key, row.valueJson);
    }
  } catch {
    // DB may not be migrated yet in dev
  }
}

export function getRuntimeFlag(key: string, fallback = false): boolean {
  const val = configStore.get(key);
  if (typeof val === "boolean") return val;
  if (typeof val === "object" && val !== null && "enabled" in val) {
    return Boolean((val as { enabled: boolean }).enabled);
  }
  return fallback;
}

export function isMaintenanceMode(): boolean {
  return getRuntimeFlag("maintenance_mode", false);
}

export function isReadOnlyMode(): boolean {
  return getRuntimeFlag("read_only_mode", false);
}

export async function getInfraHealth(clientRegion?: string | null) {
  const platform = await getPlatformHealth();
  const cache = await getCacheProvider().stats();
  const region = selectNearestRegion(clientRegion as Parameters<typeof selectNearestRegion>[0]);

  const services = [
    { service: "database", status: platform.services.database.status, latencyMs: platform.services.database.latencyMs },
    { service: "livekit", status: platform.services.livekit.status, latencyMs: platform.services.livekit.latencyMs },
    { service: "ai", status: platform.services.ai.status, latencyMs: platform.services.ai.latencyMs },
    { service: "cache", status: cache.keys >= 0 ? "healthy" : "degraded", latencyMs: 1 },
    { service: "queue", status: globalQueue.getDepth() < 1000 ? "healthy" : "degraded", latencyMs: 1 },
  ];

  const unhealthy = services.filter((s) => s.status === "unhealthy").length;
  const degraded = services.filter((s) => s.status === "degraded").length;
  const status = unhealthy > 0 ? "unhealthy" : degraded > 0 ? "degraded" : "healthy";

  return {
    status,
    region,
    primaryRegion: PRIMARY_REGION,
    services,
    uptimeSec: appMetrics.snapshot().uptimeSec,
    metrics: appMetrics.snapshot(),
    queueDepth: globalQueue.getDepth(),
    deadLetterCount: globalQueue.getDeadLetterCount(),
    cache,
  };
}
