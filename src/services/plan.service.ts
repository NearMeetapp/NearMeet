import "server-only";

import { prisma } from "@/lib/db";
import { SAAS_PLANS } from "@/lib/saas/plans";
import type { SaasPlanSummary } from "@/types/saas.types";

export const planService = {
  async ensurePlans() {
    for (const [index, plan] of SAAS_PLANS.entries()) {
      const record = await prisma.subscriptionPlan.upsert({
        where: { slug: plan.slug },
        update: {
          name: plan.name,
          tier: plan.tier,
          priceMonthlyCents: plan.priceMonthlyCents,
          priceYearlyCents: plan.priceYearlyCents,
          supportLevel: plan.supportLevel,
          limitsJson: plan.limits,
          featuresJson: plan.features,
          sortOrder: index,
        },
        create: {
          slug: plan.slug,
          name: plan.name,
          tier: plan.tier,
          priceMonthlyCents: plan.priceMonthlyCents,
          priceYearlyCents: plan.priceYearlyCents,
          supportLevel: plan.supportLevel,
          limitsJson: plan.limits,
          featuresJson: plan.features,
          sortOrder: index,
        },
      });

      for (const [key, enabled] of Object.entries(plan.features)) {
        await prisma.subscriptionFeature.upsert({
          where: { planId_featureKey: { planId: record.id, featureKey: key } },
          update: { enabled },
          create: { planId: record.id, featureKey: key, enabled },
        });
      }

      for (const [metric, limitValue] of Object.entries(plan.limits)) {
        await prisma.featureLimit.upsert({
          where: { planId_metric: { planId: record.id, metric } },
          update: { limitValue },
          create: { planId: record.id, metric, limitValue },
        });
      }
    }
  },

  async list(): Promise<SaasPlanSummary[]> {
    const plans = await prisma.subscriptionPlan.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    });
    return plans.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      tier: p.tier,
      priceMonthlyCents: p.priceMonthlyCents,
      priceYearlyCents: p.priceYearlyCents,
      supportLevel: p.supportLevel,
      limits: p.limitsJson as Record<string, number>,
      features: p.featuresJson as Record<string, boolean>,
    }));
  },

  async getBySlug(slug: string) {
    return prisma.subscriptionPlan.findUnique({ where: { slug } });
  },
};
