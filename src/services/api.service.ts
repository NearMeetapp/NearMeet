import "server-only";

import { prisma } from "@/lib/db";

export const sdkService = {
  getClientInfo() {
    return {
      name: "@nearmeet/sdk",
      version: "1.0.0",
      languages: ["typescript", "javascript"],
      features: ["rest", "graphql", "pagination", "retry", "streaming-ready"],
    };
  },

  async getUsageForKey(prefix: string) {
    const since = new Date();
    since.setDate(since.getDate() - 7);
    return prisma.apiRequest.count({
      where: { apiKeyPrefix: prefix, createdAt: { gte: since } },
    });
  },
};

export const apiService = {
  async checkRateLimit(keyPrefix: string, organizationId?: string, limit = 60): Promise<boolean> {
    const windowStart = new Date();
    windowStart.setSeconds(0, 0);
    const record = await prisma.apiRateLimit.upsert({
      where: { keyPrefix_windowStart: { keyPrefix, windowStart } },
      update: { requestCount: { increment: 1 } },
      create: { keyPrefix, windowStart, organizationId, requestCount: 1, limitPerMinute: limit },
    });
    return record.requestCount <= limit;
  },

  async logRequest(input: {
    organizationId?: string;
    userId?: string;
    method: string;
    path: string;
    statusCode: number;
    durationMs?: number;
    apiKeyPrefix?: string;
    rateLimited?: boolean;
  }) {
    const status =
      input.rateLimited || input.statusCode === 429
        ? "RATE_LIMITED"
        : input.statusCode >= 400
          ? "ERROR"
          : "SUCCESS";

    await prisma.apiRequest.create({
      data: {
        organizationId: input.organizationId,
        userId: input.userId,
        method: input.method,
        path: input.path,
        status,
        statusCode: input.statusCode,
        durationMs: input.durationMs,
        apiKeyPrefix: input.apiKeyPrefix,
      },
    });

    if (input.organizationId) {
      const today = new Date(new Date().toISOString().split("T")[0]!);
      await prisma.apiAnalytics.upsert({
        where: { organizationId_date: { organizationId: input.organizationId, date: today } },
        update: {
          totalRequests: { increment: 1 },
          successCount: status === "SUCCESS" ? { increment: 1 } : undefined,
          errorCount: status === "ERROR" ? { increment: 1 } : undefined,
          rateLimited: status === "RATE_LIMITED" ? { increment: 1 } : undefined,
        },
        create: {
          organizationId: input.organizationId,
          date: today,
          totalRequests: 1,
          successCount: status === "SUCCESS" ? 1 : 0,
          errorCount: status === "ERROR" ? 1 : 0,
          rateLimited: status === "RATE_LIMITED" ? 1 : 0,
        },
      });
    }
  },

  async getAnalytics(organizationId: string, days = 30) {
    const since = new Date();
    since.setDate(since.getDate() - days);
    return prisma.apiAnalytics.findMany({
      where: { organizationId, date: { gte: since } },
      orderBy: { date: "asc" },
    });
  },

  async listRequests(organizationId: string, limit = 50) {
    return prisma.apiRequest.findMany({
      where: { organizationId },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  },
};
