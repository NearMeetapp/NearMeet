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

function stripWrappingQuotes(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

/** Append a query param without parsing the URL (passwords often contain @ # %). */
function withParam(url: string, key: string, value: string): string {
  if (new RegExp(`[?&]${key}=`).test(url)) return url;
  return `${url}${url.includes("?") ? "&" : "?"}${key}=${value}`;
}

/**
 * Supabase transaction pooler (port 6543) needs pgbouncer mode or Prisma throws
 * "prepared statement already exists" on Vercel. Cap the pool at 1 connection.
 */
function prepareServerlessDatabaseUrl(url: string): string {
  const serverless = process.env.VERCEL === "1" || Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME);
  if (!serverless) return url;

  const isLocal = url.includes("localhost") || url.includes("127.0.0.1");
  if (isLocal) return url;

  let next = withParam(url, "connection_limit", "1");
  next = withParam(next, "sslmode", "require");

  // Port 6543 is Supabase's transaction pooler. Prepared statements break there.
  const sessionPooler = /:5432(\/|\?|$)/.test(url);
  const transactionPooler =
    /:6543(\/|\?|$)/.test(url) || (url.includes("pooler.supabase.com") && !sessionPooler);
  if (transactionPooler) {
    next = withParam(next, "pgbouncer", "true");
  }
  return next;
}

function resolveDatabaseUrl(): string {
  const raw = process.env.DATABASE_URL?.trim();
  if (!raw) {
    // Match env.ts build placeholder — real runtime traffic still needs Supabase set in Vercel.
    return "postgresql://postgres:postgres@127.0.0.1:5432/nearmeet?schema=public";
  }
  return prepareServerlessDatabaseUrl(stripWrappingQuotes(raw));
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
              console[level](`[db] ${model}.${operation} ${durationMs}ms${slow ? " (slow)" : ""}`);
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
