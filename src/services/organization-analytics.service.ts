import "server-only";

import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/rbac/check";
import { PERMISSIONS } from "@/lib/rbac/permissions";
import type { EnterpriseAnalytics } from "@/types/enterprise.types";

export const organizationAnalyticsService = {
  async getOrganizationAnalytics(userId: string, organizationId: string): Promise<EnterpriseAnalytics> {
    await requirePermission(userId, organizationId, PERMISSIONS.ANALYTICS_VIEW);

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const workspaceIds = (
      await prisma.workspace.findMany({ where: { organizationId }, select: { id: true } })
    ).map((w) => w.id);

    const [analytics, memberCount, upcomingMeetings] = await Promise.all([
      prisma.workspaceAnalytics.aggregate({
        where: { organizationId, date: { gte: thirtyDaysAgo } },
        _sum: {
          meetingsCount: true,
          participants: true,
          minutesTotal: true,
          aiTokensUsed: true,
          emailsSent: true,
          storageGb: true,
        },
      }),
      prisma.organizationMember.count({ where: { organizationId, deletedAt: null, status: "ACTIVE" } }),
      workspaceIds.length
        ? prisma.meeting.count({
            where: {
              workspaceId: { in: workspaceIds },
              status: "SCHEDULED",
              scheduledAt: { gte: new Date() },
            },
          })
        : Promise.resolve(0),
    ]);

    const sums = analytics._sum;
    const meetingsCount = sums.meetingsCount ?? 0;
    const healthScore = Math.min(100, 70 + (memberCount > 0 ? 10 : 0) + (meetingsCount > 0 ? 20 : 0));

    return {
      meetingsCount,
      participantsTotal: sums.participants ?? 0,
      minutesTotal: sums.minutesTotal ?? 0,
      aiTokensUsed: sums.aiTokensUsed ?? 0,
      emailsSent: sums.emailsSent ?? 0,
      storageGb: sums.storageGb ?? 0,
      memberCount,
      upcomingMeetings,
      healthScore,
    };
  },
};
