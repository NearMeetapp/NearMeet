import "server-only";

const metrics = {
  requests: 0,
  errors: 0,
  healthChecks: 0,
  dbQueries: 0,
  aiCalls: 0,
  startedAt: Date.now(),
};

export const appMetrics = {
  incrementRequests() {
    metrics.requests += 1;
  },
  incrementErrors() {
    metrics.errors += 1;
  },
  incrementHealthChecks() {
    metrics.healthChecks += 1;
  },
  incrementDbQueries(count = 1) {
    metrics.dbQueries += count;
  },
  incrementAiCalls() {
    metrics.aiCalls += 1;
  },
  snapshot() {
    const uptimeSec = Math.floor((Date.now() - metrics.startedAt) / 1000);
    return {
      ...metrics,
      uptimeSec,
      memoryMb: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
    };
  },
  reset() {
    metrics.requests = 0;
    metrics.errors = 0;
    metrics.healthChecks = 0;
  },
};
