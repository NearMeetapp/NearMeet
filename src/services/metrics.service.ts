import "server-only";

import { prisma } from "@/lib/db";
import { appMetrics } from "@/lib/monitoring/metrics";
import { cacheService } from "@/services/cache.service";
import { queueService } from "@/services/queue.service";
import type { MetricsSnapshot } from "@/types/infrastructure.types";

export const metricsService = {
  snapshot(): MetricsSnapshot {
    const m = appMetrics.snapshot();
    return {
      requests: m.requests,
      errors: m.errors,
      cpuPercent: 0,
      memoryMb: m.memoryMb,
      redisConnected: Boolean(process.env.REDIS_URL),
      queueDepth: queueService.getDepth(),
      activeMeetings: 0,
      latencyP99Ms: 0,
    };
  },

  async record(name: string, value: number, unit = "count", tags?: Record<string, unknown>) {
    return prisma.metricSnapshot.create({
      data: { name, value, unit, tagsJson: tags },
    });
  },

  async getRecent(name: string, limit = 100) {
    return prisma.metricSnapshot.findMany({
      where: { name },
      orderBy: { recordedAt: "desc" },
      take: limit,
    });
  },

  async aggregateAll() {
    const [cache, queueDepth] = await Promise.all([cacheService.stats(), Promise.resolve(queueService.getDepth())]);
    return { ...this.snapshot(), cache, queueDepth };
  },
};
