export const INFRA_DEFAULTS = {
  cacheTtlMs: 300_000,
  queueMaxAttempts: 3,
  circuitBreakerThreshold: 5,
  circuitBreakerResetMs: 30_000,
  rateLimitWindowMs: 60_000,
  healthCheckTimeoutMs: 5_000,
} as const;
