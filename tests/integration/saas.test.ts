import { describe, expect, it } from "vitest";

describe("SaaS module exports", () => {
  it("loads SaaS types", async () => {
    const types = await import("@/types/saas.types");
    expect(types).toBeDefined();
  });

  it("loads SaaS hooks", async () => {
    const hooks = await import("@/hooks/saas");
    expect(hooks.useSubscription).toBeDefined();
    expect(hooks.usePlans).toBeDefined();
    expect(hooks.usePlatformMetrics).toBeDefined();
  });

  it("loads SaaS plan service", async () => {
    const mod = await import("@/services/plan.service");
    expect(mod.planService.ensurePlans).toBeDefined();
    expect(mod.planService.list).toBeDefined();
  });

  it("loads billing and invoice services", async () => {
    const billing = await import("@/services/billing.service");
    const invoice = await import("@/services/invoice.service");
    expect(billing.billingService.audit).toBeDefined();
    expect(invoice.invoiceService.list).toBeDefined();
  });

  it("loads quota service SaaS delegation", async () => {
    const quota = await import("@/services/quota.service");
    expect(quota.quotaService.checkLimit).toBeDefined();
    expect(quota.quotaService.enforce).toBeDefined();
  });
});
