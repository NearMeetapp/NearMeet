import { describe, expect, it } from "vitest";

import { SAAS_PLANS, FEATURE_KEYS, isUnlimited, withinLimit } from "@/lib/saas/plans";

describe("SaaS plan definitions", () => {
  it("defines five tiers", () => {
    expect(SAAS_PLANS).toHaveLength(5);
    expect(SAAS_PLANS.map((p) => p.slug)).toEqual([
      "free",
      "starter",
      "professional",
      "business",
      "enterprise",
    ]);
  });

  it("includes required limit fields on each plan", () => {
    for (const plan of SAAS_PLANS) {
      expect(plan.limits.maxMeetings).toBeDefined();
      expect(plan.limits.maxParticipants).toBeDefined();
      expect(plan.limits.recordingHours).toBeDefined();
      expect(plan.limits.storageGb).toBeDefined();
      expect(plan.limits.aiCredits).toBeDefined();
      expect(plan.limits.apiRequests).toBeDefined();
      expect(plan.limits.maxSeats).toBeDefined();
    }
  });

  it("includes feature flags on each plan", () => {
    for (const plan of SAAS_PLANS) {
      for (const key of FEATURE_KEYS) {
        expect(typeof plan.features[key]).toBe("boolean");
      }
    }
  });

  it("enterprise tier has unlimited quotas", () => {
    const enterprise = SAAS_PLANS.find((p) => p.slug === "enterprise")!;
    expect(isUnlimited(enterprise.limits.maxMeetings)).toBe(true);
    expect(isUnlimited(enterprise.limits.aiCredits)).toBe(true);
  });
});

describe("quota helpers", () => {
  it("withinLimit respects finite caps", () => {
    expect(withinLimit(5, 10)).toBe(true);
    expect(withinLimit(10, 10)).toBe(false);
  });

  it("withinLimit allows unlimited", () => {
    expect(withinLimit(999999, -1)).toBe(true);
  });

  it("isUnlimited detects sentinel", () => {
    expect(isUnlimited(-1)).toBe(true);
    expect(isUnlimited(0)).toBe(false);
  });
});
