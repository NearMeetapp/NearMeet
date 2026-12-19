import "server-only";

import {
  getInfraHealth,
  loadRuntimeConfig,
  getRuntimeFlag,
  isMaintenanceMode,
  isReadOnlyMode,
} from "@/infrastructure/runtime/config";
import { prisma } from "@/lib/db";
import { metricsService } from "@/services/metrics.service";
import { cacheService } from "@/services/cache.service";
import { queueService } from "@/services/queue.service";
import { regionService } from "@/services/region.service";
import type { PlatformHealthSummary } from "@/types/infrastructure.types";

export const monitoringService = {
  async getHealth(clientRegion?: string | null): Promise<PlatformHealthSummary> {
    const health = await getInfraHealth(clientRegion);
    return {
      status: health.status as PlatformHealthSummary["status"],
      services: health.services,
      region: health.region,
      uptimeSec: health.uptimeSec,
    };
  },

  async getDashboard() {
    const [health, metrics, cache, queueDepth, regions] = await Promise.all([
      this.getHealth(),
      metricsService.aggregateAll(),
      cacheService.stats(),
      Promise.resolve(queueService.getDepth()),
      regionService.list(),
    ]);
    return { health, metrics, cache, queueDepth, regions };
  },

  async recordServiceHealth(service: string, status: string, latencyMs?: number) {
    return prisma.serviceHealth.create({
      data: {
        service,
        status: status as "HEALTHY" | "DEGRADED" | "UNHEALTHY" | "UNKNOWN",
        latencyMs,
      },
    });
  },
};

export const cloudService = {
  async bootstrap() {
    await loadRuntimeConfig();
    // Region upserts run in long-lived servers. On Vercel each cold start
    // would open a write transaction before the first request.
    if (process.env.VERCEL !== "1") {
      await regionService.ensureRegions();
    }
  },

  getFlags() {
    return {
      maintenanceMode: isMaintenanceMode(),
      readOnlyMode: isReadOnlyMode(),
    };
  },

  getRuntimeFlag,
};
