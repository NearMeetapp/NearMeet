import "server-only";

import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/rbac/check";
import { PERMISSIONS } from "@/lib/rbac/permissions";
import { planService } from "@/services/plan.service";
import { billingService } from "@/services/billing.service";
import type { SubscriptionSummary } from "@/types/saas.types";

export const subscriptionService = {
  async get(organizationId: string): Promise<SubscriptionSummary | null> {
    const sub = await prisma.organizationSubscription.findUnique({
      where: { organizationId },
      include: { plan: true },
    });
    if (!sub) return null;
    return {
      id: sub.id,
      organizationId: sub.organizationId,
      planSlug: sub.plan.slug,
      planName: sub.plan.name,
      tier: sub.plan.tier,
      status: sub.status,
      seatCount: sub.seatCount,
      billingCycle: sub.billingCycle,
      currentPeriodEnd: sub.currentPeriodEnd?.toISOString() ?? null,
      trialEndsAt: sub.trialEndsAt?.toISOString() ?? null,
      cancelAtPeriodEnd: sub.cancelAtPeriodEnd,
    };
  },

  async ensureSubscription(organizationId: string, planSlug = "free") {
    await planService.ensurePlans();
    const existing = await prisma.organizationSubscription.findUnique({
      where: { organizationId },
    });
    if (existing) return existing;

    const plan = await prisma.subscriptionPlan.findUniqueOrThrow({ where: { slug: planSlug } });
    const trialEnds = new Date();
    trialEnds.setDate(trialEnds.getDate() + 14);

    return prisma.organizationSubscription.create({
      data: {
        organizationId,
        planId: plan.id,
        status: planSlug === "free" ? "ACTIVE" : "TRIALING",
        seatCount: (plan.limitsJson as { maxSeats?: number }).maxSeats ?? 5,
        trialEndsAt: planSlug === "free" ? null : trialEnds,
        currentPeriodEnd: trialEnds,
      },
    });
  },

  async upgrade(userId: string, organizationId: string, planSlug: string) {
    await requirePermission(userId, organizationId, PERMISSIONS.BILLING_MANAGE);
    const plan = await prisma.subscriptionPlan.findUniqueOrThrow({ where: { slug: planSlug } });
    const periodEnd = new Date();
    periodEnd.setMonth(periodEnd.getMonth() + 1);

    const sub = await prisma.organizationSubscription.upsert({
      where: { organizationId },
      update: {
        planId: plan.id,
        status: "ACTIVE",
        cancelAtPeriodEnd: false,
        cancelledAt: null,
        currentPeriodStart: new Date(),
        currentPeriodEnd: periodEnd,
      },
      create: {
        organizationId,
        planId: plan.id,
        status: "ACTIVE",
        currentPeriodEnd: periodEnd,
      },
    });

    await billingService.syncQuotasFromPlan(organizationId, plan.id);
    await billingService.audit(organizationId, userId, "UPGRADE", "OrganizationSubscription", sub.id, {
      planSlug,
    });
    return sub;
  },

  async downgrade(userId: string, organizationId: string, planSlug: string) {
    await requirePermission(userId, organizationId, PERMISSIONS.BILLING_MANAGE);
    return this.upgrade(userId, organizationId, planSlug);
  },

  async cancel(userId: string, organizationId: string, immediate = false) {
    await requirePermission(userId, organizationId, PERMISSIONS.BILLING_MANAGE);
    const sub = await prisma.organizationSubscription.update({
      where: { organizationId },
      data: immediate
        ? { status: "CANCELLED", cancelledAt: new Date(), cancelAtPeriodEnd: false }
        : { cancelAtPeriodEnd: true },
    });
    await billingService.audit(organizationId, userId, "CANCEL", "OrganizationSubscription", sub.id);
    return sub;
  },

  async renew(userId: string, organizationId: string) {
    await requirePermission(userId, organizationId, PERMISSIONS.BILLING_MANAGE);
    const periodEnd = new Date();
    periodEnd.setMonth(periodEnd.getMonth() + 1);
    return prisma.organizationSubscription.update({
      where: { organizationId },
      data: {
        status: "ACTIVE",
        cancelAtPeriodEnd: false,
        cancelledAt: null,
        currentPeriodStart: new Date(),
        currentPeriodEnd: periodEnd,
      },
    });
  },

  async isFeatureEnabled(organizationId: string, featureKey: string): Promise<boolean> {
    const sub = await prisma.organizationSubscription.findUnique({
      where: { organizationId },
      include: { plan: { include: { features: true } } },
    });
    if (!sub) return false;
    const feature = sub.plan.features.find((f) => f.featureKey === featureKey);
    if (feature) return feature.enabled;
    const features = sub.plan.featuresJson as Record<string, boolean>;
    return features[featureKey] ?? false;
  },
};
