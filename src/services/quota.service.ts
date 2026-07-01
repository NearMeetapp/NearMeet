import "server-only";

import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/rbac/check";
import { PERMISSIONS } from "@/lib/rbac/permissions";
import type { QuotaSummary } from "@/types/enterprise.types";

import { saasQuotaService } from "@/services/usage.service";

export const quotaService = {
  async getSummary(userId: string, organizationId: string): Promise<QuotaSummary> {
    await requirePermission(userId, organizationId, PERMISSIONS.ANALYTICS_VIEW);
    const [meeting, storage, ai, memberCount, settings] = await Promise.all([
      prisma.meetingQuota.findUnique({ where: { organizationId } }),
      prisma.storageQuota.findUnique({ where: { organizationId } }),
      prisma.aIQuota.findUnique({ where: { organizationId } }),
      prisma.organizationMember.count({ where: { organizationId, deletedAt: null, status: "ACTIVE" } }),
      prisma.organizationSettings.findUnique({ where: { organizationId } }),
    ]);

    return {
      meetings: {
        maxConcurrent: meeting?.maxConcurrent ?? 10,
        maxParticipants: meeting?.maxParticipants ?? 100,
      },
      storage: {
        limitGb: storage?.limitGb ?? 10,
        usedGb: storage?.usedGb ?? 0,
      },
      ai: {
        maxRequests: ai?.maxRequests ?? 1000,
        usedRequests: ai?.usedRequests ?? 0,
        maxTokens: ai?.maxTokens ?? 1000000,
        usedTokens: ai?.usedTokens ?? 0,
      },
      members: {
        limit: settings?.maxMembers ?? 100,
        used: memberCount,
      },
    };
  },

  async incrementAiUsage(organizationId: string, tokens: number) {
    await prisma.aIQuota.updateMany({
      where: { organizationId },
      data: { usedRequests: { increment: 1 }, usedTokens: { increment: tokens } },
    });
    const { usageService } = await import("@/services/usage.service");
    await usageService.record(organizationId, "AI_TOKENS", tokens);
    await usageService.record(organizationId, "AI_REQUESTS", 1);
  },

  async checkLimit(organizationId: string, metric: string, increment = 1) {
    return saasQuotaService.checkLimit(organizationId, metric, increment);
  },

  async enforce(organizationId: string, metric: string, increment = 1) {
    return saasQuotaService.enforce(organizationId, metric, increment);
  },
};
