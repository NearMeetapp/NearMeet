import { describe, expect, it } from "vitest";

import {
  CLOUD_REGIONS,
  PRIMARY_REGION,
  selectNearestRegion,
  getFailoverRegion,
} from "@/infrastructure/cloud/regions";
import { InMemoryCacheProvider, buildCacheKey } from "@/infrastructure/cache/provider";
import { globalQueue } from "@/infrastructure/queue/provider";
import { CircuitBreaker } from "@/infrastructure/health/reliability";
import { HybridSearchEngine } from "@/infrastructure/search/engine";
import { checkDistributedRateLimit } from "@/infrastructure/edge/security";

describe("cloud regions", () => {
  it("defines six global regions", () => {
    expect(CLOUD_REGIONS).toHaveLength(6);
    expect(PRIMARY_REGION).toBe("US_EAST");
  });

  it("selects nearest active region", () => {
    expect(selectNearestRegion("INDIA")).toBe("INDIA");
    expect(selectNearestRegion(null)).toBe("US_EAST");
  });

  it("provides failover region", () => {
    expect(getFailoverRegion("US_EAST")).not.toBe("US_EAST");
  });
});

describe("cache provider", () => {
  it("stores and retrieves with TTL", async () => {
    const cache = new InMemoryCacheProvider();
    await cache.set("k", "v", 60_000);
    expect(await cache.get("k")).toBe("v");
    expect(await cache.stats()).toMatchObject({ keys: 1 });
  });

  it("builds namespaced keys", () => {
    expect(buildCacheKey("meeting", "abc")).toBe("nm:meeting:abc");
  });
});

describe("queue provider", () => {
  it("enqueues and processes jobs", async () => {
    const results: string[] = [];
    globalQueue.register("email", async (job) => {
      results.push(job.name);
    });
    globalQueue.enqueue("email", { name: "test-job", data: {} });
    await new Promise((r) => setTimeout(r, 50));
    expect(results).toContain("test-job");
  });
});

describe("circuit breaker", () => {
  it("opens after threshold failures", async () => {
    const cb = new CircuitBreaker(2, 1000);
    await expect(cb.execute(async () => { throw new Error("fail"); })).rejects.toThrow();
    await expect(cb.execute(async () => { throw new Error("fail"); })).rejects.toThrow();
    expect(cb.getState()).toBe("open");
  });
});

describe("search engine", () => {
  it("indexes and searches documents", async () => {
    const engine = new HybridSearchEngine();
    await engine.index("meeting", "1", { title: "Standup", body: "NEAR protocol daily standup meeting" });
    const result = await engine.search({ q: "standup" });
    expect(result.hits.length).toBeGreaterThan(0);
  });
});

describe("distributed rate limit", () => {
  it("blocks after max requests", () => {
    const key = `test-${Date.now()}`;
    expect(checkDistributedRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkDistributedRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkDistributedRateLimit(key, 2, 60_000).allowed).toBe(false);
  });
});

describe("reliability withinLimit", () => {
  it("is exported from reliability module", async () => {
    const mod = await import("@/infrastructure/health/reliability");
    expect(mod.withRetry).toBeDefined();
  });
});
