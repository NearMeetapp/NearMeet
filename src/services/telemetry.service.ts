import "server-only";

import { tracer, initOpenTelemetry } from "@/infrastructure/telemetry/tracer";
import { enrichLogContext, shouldSample } from "@/infrastructure/telemetry/logging";

export const telemetryService = {
  init() {
    initOpenTelemetry();
  },

  startSpan(name: string) {
    return tracer.startSpan(name);
  },

  instrument<T>(name: string, fn: () => T | Promise<T>) {
    return tracer.instrument(name, fn);
  },

  getRecentTraces(limit = 50) {
    return tracer.getRecentSpans(limit);
  },

  enrichContext(ctx: Record<string, unknown>) {
    return enrichLogContext(ctx);
  },

  shouldSampleLog() {
    return shouldSample();
  },
};
