import "server-only";

import { prisma } from "@/lib/db";
import { withinLimit } from "@/lib/saas/plans";
import { requirePermission } from "@/lib/rbac/check";
import { PERMISSIONS } from "@/lib/rbac/permissions";
import type { UsageSummary } from "@/types/saas.types";

export const usageService = {
  async record(
    organizationId: string,
    metric: "MEETING_MINUTES" | "STORAGE_GB" | "BANDWIDTH_GB" | "RECORDING_HOURS" | "AI_TOKENS" | "AI_REQUESTS" | "API_REQUESTS" | "PLUGIN_EXECUTIONS" | "WORKFLOW_EXECUTIONS" | "USERS" | "ORGANIZATIONS",
    quantity: number,
    metadata?: Record<string, unknown>,
  ) {
    await prisma.usageRecord.create({
      data: { organizationId, metric, quantity, metadataJson: metadata },
    });

    const today = new Date(new Date().toISOString().split("T")[0]!);
    const snapshot = await prisma.organizationUsage.upsert({
      where: { organizationId_date: { organizationId, date: today } },
      update: {},
      create: { organizationId, date: today },
    });

    const updates: Record<string, { increment: number }> = {};
    switch (metric) {
      case "MEETING_MINUTES":
        updates.meetingMinutes = { increment: quantity };
        break;
      case "STORAGE_GB":
        updates.storageGb = { increment: quantity };
        break;
      case "BANDWIDTH_GB":
        updates.bandwidthGb = { increment: quantity };
        break;
      case "RECORDING_HOURS":
        updates.recordingHours = { increment: quantity };
        break;
      case "AI_TOKENS":
        updates.aiTokens = { increment: quantity };
        break;
      case "AI_REQUESTS":
        updates.aiRequests = { increment: quantity };
        break;
      case "API_REQUESTS":
        updates.apiRequests = { increment: quantity };
        break;
    }

    if (Object.keys(updates).length > 0) {
      await prisma.organizationUsage.update({
        where: { id: snapshot.id },
        data: updates,
      });
    }
  },

  async getSummary(userId: string, organizationId: string): Promise<UsageSummary> {
    await requirePermission(userId, organizationId, PERMISSIONS.ANALYTICS_VIEW);

    const today = new Date(new Date().toISOString().split("T")[0]!);
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

    const [monthly, sub] = await Promise.all([
      prisma.organizationUsage.aggregate({
        where: { organizationId, date: { gte: monthStart } },
        _sum: {
          meetingMinutes: true,
          storageGb: true,
          bandwidthGb: true,
          recordingHours: true,
          aiTokens: true,
          aiRequests: true,
          apiRequests: true,
        },
      }),
      prisma.organizationSubscription.findUnique({
        where: { organizationId },
        include: { plan: true },
      }),
    ]);

    const sums = monthly._sum;
    const limits = (sub?.plan.limitsJson ?? {}) as Record<string, number>;

    const usage = {
      meetingMinutes: sums.meetingMinutes ?? 0,
      storageGb: sums.storageGb ?? 0,
      bandwidthGb: sums.bandwidthGb ?? 0,
      recordingHours: sums.recordingHours ?? 0,
      aiTokens: sums.aiTokens ?? 0,
      aiRequests: sums.aiRequests ?? 0,
      apiRequests: sums.apiRequests ?? 0,
    };

    const percentUsed: Record<string, number> = {};
    const limitMap: Record<string, number> = {
      meetingMinutes: limits.maxMeetings ?? 0,
      storageGb: limits.storageGb ?? 0,
      aiTokens: limits.aiCredits ?? 0,
      apiRequests: limits.apiRequests ?? 0,
      recordingHours: limits.recordingHours ?? 0,
    };

    for (const [key, used] of Object.entries(usage)) {
      const limit = limitMap[key] ?? 0;
      percentUsed[key] = limit > 0 ? Math.min(100, (used / limit) * 100) : 0;
    }

    return { ...usage, limits: limitMap, percentUsed };
  },

  async getDailyTrend(organizationId: string, days = 30) {
    const since = new Date();
    since.setDate(since.getDate() - days);
    return prisma.organizationUsage.findMany({
      where: { organizationId, date: { gte: since } },
      orderBy: { date: "asc" },
    });
  },
};

export const saasQuotaService = {
  async checkLimit(organizationId: string, metric: string, increment = 1) {
    const sub = await prisma.organizationSubscription.findUnique({
      where: { organizationId },
      include: { plan: true },
    });
    if (!sub) return { allowed: true, used: 0, limit: -1, upgradeRequired: false };

    const limits = sub.plan.limitsJson as Record<string, number>;
    const limit = limits[metric] ?? -1;

    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    let used = 0;
    const agg = await prisma.organizationUsage.aggregate({
      where: { organizationId, date: { gte: monthStart } },
      _sum: { meetingMinutes: true, aiTokens: true, apiRequests: true, recordingHours: true, storageGb: true },
    });

    switch (metric) {
      case "maxMeetings":
        used = await prisma.meeting.count({
          where: { workspace: { organizationId }, createdAt: { gte: monthStart } },
        });
        break;
      case "aiCredits":
        used = agg._sum.aiTokens ?? 0;
        break;
      case "apiRequests":
        used = agg._sum.apiRequests ?? 0;
        break;
      case "recordingHours":
        used = agg._sum.recordingHours ?? 0;
        break;
      case "storageGb":
        used = agg._sum.storageGb ?? 0;
        break;
      default:
        used = 0;
    }

    const allowed = withinLimit(used + increment, limit);
    return {
      allowed,
      used,
      limit,
      upgradeRequired: !allowed,
      message: allowed ? undefined : `Plan limit reached for ${metric}. Please upgrade your subscription.`,
    };
  },

  async enforce(organizationId: string, metric: string, increment = 1) {
    const result = await this.checkLimit(organizationId, metric, increment);
    if (!result.allowed) {
      throw new Error(result.message ?? "Quota exceeded");
    }
    return result;
  },
};
