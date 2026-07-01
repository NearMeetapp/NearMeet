import { describe, expect, it } from "vitest";

describe("infrastructure module exports", () => {
  it("loads infrastructure index", async () => {
    const infra = await import("@/infrastructure");
    expect(infra.getCacheProvider).toBeDefined();
    expect(infra.globalQueue).toBeDefined();
    expect(infra.tracer).toBeDefined();
  });

  it("loads platform ops hooks", async () => {
    const hooks = await import("@/hooks/platform-ops");
    expect(hooks.usePlatformHealth).toBeDefined();
    expect(hooks.useMetrics).toBeDefined();
    expect(hooks.useRegions).toBeDefined();
  });

  it("loads cloud services", async () => {
    const cache = await import("@/services/cache.service");
    const queue = await import("@/services/queue.service");
    const region = await import("@/services/region.service");
    expect(cache.cacheService.stats).toBeDefined();
    expect(queue.queueService.enqueue).toBeDefined();
    expect(region.regionService.list).toBeDefined();
  });
});
