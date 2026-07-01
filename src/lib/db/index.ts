export { prisma } from "./prisma";
export type { ExtendedPrismaClient, PrismaClient } from "./prisma";

export {
  getDatabaseRuntime,
  isServerlessRuntime,
  getSlowQueryThresholdMs,
  shouldLogQueries,
  validateDatabaseEnv,
  getReadReplicaUrl,
} from "./config";

export { recordQueryMetric, getQueryMetrics, getQueryMetricsSummary, resetQueryMetrics } from "./metrics";

export { withRetry, connectWithRetry } from "./retry";

export { withTransaction, updateWithVersion } from "./transactions";
export type { TransactionClient, TransactionOptions } from "./transactions";

export { checkDatabaseHealth } from "./health";
export type { DatabaseHealthResult } from "./health";

export { registerGracefulShutdown } from "./shutdown";
