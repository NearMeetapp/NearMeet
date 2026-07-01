import "server-only";

export interface QueryMetric {
  model: string;
  operation: string;
  durationMs: number;
  timestamp: Date;
  slow: boolean;
}

const MAX_METRICS = 100;
const metricsBuffer: QueryMetric[] = [];

export function recordQueryMetric(metric: QueryMetric): void {
  metricsBuffer.push(metric);
  if (metricsBuffer.length > MAX_METRICS) {
    metricsBuffer.shift();
  }
}

export function getQueryMetrics(): QueryMetric[] {
  return [...metricsBuffer];
}

export function getQueryMetricsSummary(): {
  totalQueries: number;
  slowQueries: number;
  avgDurationMs: number;
  maxDurationMs: number;
} {
  if (metricsBuffer.length === 0) {
    return { totalQueries: 0, slowQueries: 0, avgDurationMs: 0, maxDurationMs: 0 };
  }

  const durations = metricsBuffer.map((m) => m.durationMs);
  const slowQueries = metricsBuffer.filter((m) => m.slow).length;

  return {
    totalQueries: metricsBuffer.length,
    slowQueries,
    avgDurationMs: Math.round(durations.reduce((a, b) => a + b, 0) / durations.length),
    maxDurationMs: Math.max(...durations),
  };
}

export function resetQueryMetrics(): void {
  metricsBuffer.length = 0;
}
