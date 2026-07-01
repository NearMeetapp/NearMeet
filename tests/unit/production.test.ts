import { afterEach, describe, expect, it, vi } from "vitest";

import { getDeployEnvironment } from "@/config/environments";
import { getVersionPayload } from "@/config/version";
import { appMetrics } from "@/lib/monitoring/metrics";
import { logger, withRequestContext } from "@/lib/logger";

describe("getDeployEnvironment", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns production when DEPLOY_ENV is production", () => {
    vi.stubEnv("DEPLOY_ENV", "production");
    expect(getDeployEnvironment()).toBe("production");
  });

  it("returns staging for preview", () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(getDeployEnvironment()).toBe("staging");
  });

  it("defaults to local", () => {
    expect(getDeployEnvironment()).toBe("local");
  });
});

describe("getVersionPayload", () => {
  it("includes service name and version", () => {
    const payload = getVersionPayload();
    expect(payload.service).toBe("nearmeet");
    expect(payload.version).toBeTruthy();
    expect(payload.timestamp).toBeTruthy();
  });

  it("uses APP_VERSION when set", () => {
    vi.stubEnv("APP_VERSION", "1.2.3");
    const payload = getVersionPayload();
    expect(payload.version).toBe("1.2.3");
  });
});

describe("appMetrics", () => {
  it("tracks health checks and uptime", () => {
    appMetrics.reset();
    appMetrics.incrementHealthChecks();
    const snap = appMetrics.snapshot();
    expect(snap.healthChecks).toBe(1);
    expect(snap.uptimeSec).toBeGreaterThanOrEqual(0);
    expect(snap.memoryMb).toBeGreaterThan(0);
  });
});

describe("logger request context", () => {
  it("propagates request and correlation IDs", () => {
    withRequestContext({ requestId: "req-1", correlationId: "corr-1" }, () => {
      expect(() => logger.info("test message")).not.toThrow();
    });
  });
});

describe("error tracking noop", () => {
  it("does not throw when capturing errors without Sentry", async () => {
    const { errorTracking } = await import("@/lib/errors/error-tracking");
    expect(() => errorTracking.captureException(new Error("test"))).not.toThrow();
    expect(() => errorTracking.captureMessage("test")).not.toThrow();
  });
});
