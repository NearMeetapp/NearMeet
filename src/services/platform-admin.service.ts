import "server-only";

import { PermissionDeniedError } from "@/lib/rbac/check";
import { prisma } from "@/lib/db";
import type { PlatformMetrics, RevenueSummary } from "@/types/saas.types";

export async function assertPlatformAdmin(userId: string) {
  const admin = await prisma.platformAdmin.findUnique({ where: { userId } });
  if (!admin) throw new PermissionDeniedError("Platform admin access required");
  return admin;
}

export const platformAdminService = {
  assertPlatformAdmin,

  async getMetrics(): Promise<PlatformMetrics> {
    const today = new Date(new Date().toISOString().split("T")[0]!);
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const dayAgo = new Date(Date.now() - 86400_000);

    const [
      organizations,
      meetings,
      activeSubscriptions,
      revenue,
      storage,
      apiRequests,
      dau,
      mau,
    ] = await Promise.all([
      prisma.organization.count({ where: { deletedAt: null } }),
      prisma.meeting.count({ where: { deletedAt: null } }),
      prisma.organizationSubscription.count({ where: { status: "ACTIVE" } }),
      prisma.invoice.aggregate({ _sum: { amountCents: true }, where: { paidAt: { not: null } } }),
      prisma.organizationUsage.aggregate({ _sum: { storageGb: true } }),
      prisma.organizationUsage.aggregate({
        where: { date: { gte: monthStart } },
        _sum: { apiRequests: true },
      }),
      prisma.session.count({ where: { createdAt: { gte: dayAgo } } }),
      prisma.session.count({ where: { createdAt: { gte: monthStart } } }),
    ]);

    return {
      dau,
      mau,
      organizations,
      meetings,
      activeSubscriptions,
      revenueCents: revenue._sum.amountCents ?? 0,
      storageGb: storage._sum.storageGb ?? 0,
      apiRequests: apiRequests._sum.apiRequests ?? 0,
      growthRate: 0,
    };
  },

  async listOrganizations(page = 1, pageSize = 50) {
    const skip = (page - 1) * pageSize;
    const [items, total] = await Promise.all([
      prisma.organization.findMany({
        where: { deletedAt: null },
        skip,
        take: pageSize,
        orderBy: { createdAt: "desc" },
        include: { orgSubscription: { include: { plan: true } } },
      }),
      prisma.organization.count({ where: { deletedAt: null } }),
    ]);
    return { items, total, page, pageSize };
  },

  async listSubscriptions(page = 1, pageSize = 50) {
    const skip = (page - 1) * pageSize;
    return prisma.organizationSubscription.findMany({
      skip,
      take: pageSize,
      include: { plan: true, organization: { select: { id: true, name: true, slug: true } } },
      orderBy: { createdAt: "desc" },
    });
  },

  async getSystemHealth() {
    const [orgs, pendingEvents, failedWebhooks] = await Promise.all([
      prisma.organization.count(),
      prisma.eventLog.count({ where: { status: "PENDING" } }),
      prisma.webhookDelivery.count({ where: { status: "FAILED" } }),
    ]);
    return {
      status: failedWebhooks > 10 ? "degraded" : "healthy",
      organizations: orgs,
      pendingEvents,
      failedWebhooks,
    };
  },
};

export const revenueService = {
  async getSummary(): Promise<RevenueSummary> {
    const [paidInvoices, planCounts, usageAgg] = await Promise.all([
      prisma.invoice.aggregate({ _sum: { amountCents: true }, where: { paidAt: { not: null } } }),
      prisma.organizationSubscription.groupBy({
        by: ["planId"],
        _count: { id: true },
        where: { status: "ACTIVE" },
      }),
      prisma.organizationUsage.aggregate({
        _sum: {
          meetingMinutes: true,
          aiTokens: true,
          apiRequests: true,
          storageGb: true,
        },
      }),
    ]);

    const plans = await prisma.subscriptionPlan.findMany();
    const planMap = new Map(plans.map((p) => [p.id, p.tier]));

    const activeSubs = await prisma.organizationSubscription.findMany({
      where: { status: "ACTIVE" },
      include: { plan: true },
    });
    const mrrCents = activeSubs.reduce((s, sub) => {
      return s + (sub.billingCycle === "yearly" ? sub.plan.priceYearlyCents / 12 : sub.plan.priceMonthlyCents);
    }, 0);

    return {
      totalRevenueCents: paidInvoices._sum.amountCents ?? 0,
      mrrCents: Math.round(mrrCents),
      planDistribution: planCounts.map((p) => ({
        tier: planMap.get(p.planId) ?? "UNKNOWN",
        count: p._count.id,
      })),
      usageByMetric: {
        meetingMinutes: usageAgg._sum.meetingMinutes ?? 0,
        aiTokens: usageAgg._sum.aiTokens ?? 0,
        apiRequests: usageAgg._sum.apiRequests ?? 0,
        storageGb: usageAgg._sum.storageGb ?? 0,
      },
    };
  },
};
