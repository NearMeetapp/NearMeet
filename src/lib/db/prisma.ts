import "server-only";

import { PrismaClient } from "@prisma/client";

import {
  getConnectionLimit,
  getPrismaLogLevels,
  getSlowQueryThresholdMs,
  shouldLogQueries,
} from "./config";
import { recordQueryMetric } from "./metrics";
import { registerGracefulShutdown } from "./shutdown";

const globalForPrisma = globalThis as unknown as {
  prisma: ReturnType<typeof createPrismaClient> | undefined;
};

function resolveDatabaseUrl(): string {
  const raw = process.env.DATABASE_URL?.trim();
  if (!raw) {
    // Match env.ts build placeholder — real runtime traffic still needs Supabase set in Vercel.
    return "postgresql://postgres:postgres@127.0.0.1:5432/nearmeet?schema=public";
  }
  if (
    (raw.startsWith('"') && raw.endsWith('"')) ||
    (raw.startsWith("'") && raw.endsWith("'"))
  ) {
    return raw.slice(1, -1);
  }
  return raw;
}

function createPrismaClient() {
  const baseClient = new PrismaClient({
    log: getPrismaLogLevels(),
    datasources: {
      db: {
        url: resolveDatabaseUrl(),
      },
    },
  });

  const slowThreshold = getSlowQueryThresholdMs();
  const logQueries = shouldLogQueries();

  const client = baseClient.$extends({
    query: {
      $allModels: {
        async $allOperations({ model, operation, args, query }) {
          const start = performance.now();
          try {
            const result = await query(args);
            const durationMs = Math.round(performance.now() - start);
            const slow = durationMs >= slowThreshold;

            recordQueryMetric({
              model,
              operation,
              durationMs,
              timestamp: new Date(),
              slow,
            });

            if (logQueries) {
              const level = slow ? "warn" : "log";
              console[level](
                `[db] ${model}.${operation} ${durationMs}ms${slow ? " (slow)" : ""}`,
              );
            } else if (slow) {
              console.warn(`[db] Slow query: ${model}.${operation} took ${durationMs}ms`);
            }

            return result;
          } catch (error) {
            const durationMs = Math.round(performance.now() - start);
            console.error(
              `[db] ${model}.${operation} failed after ${durationMs}ms:`,
              error instanceof Error ? error.message : error,
            );
            throw error;
          }
        },
      },
    },
  });

  registerGracefulShutdown(baseClient);

  if (getConnectionLimit() === 1) {
    console.info("[db] Serverless mode: connection pool limited to 1");
  }

  return client;
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export type { PrismaClient };
export type ExtendedPrismaClient = typeof prisma;
