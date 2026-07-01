import "server-only";

export type DatabaseRuntime = "development" | "production" | "serverless" | "edge";

const SLOW_QUERY_THRESHOLD_MS = Number(process.env.DB_SLOW_QUERY_MS ?? 200);

export function getDatabaseRuntime(): DatabaseRuntime {
  if (process.env.VERCEL === "1" || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    return "edge";
  }
  if (process.env.VERCEL_ENV === "production" || process.env.NODE_ENV === "production") {
    return process.env.VERCEL === "1" ? "serverless" : "production";
  }
  return "development";
}

export function isServerlessRuntime(): boolean {
  const runtime = getDatabaseRuntime();
  return runtime === "serverless" || runtime === "edge";
}

export function getSlowQueryThresholdMs(): number {
  return SLOW_QUERY_THRESHOLD_MS;
}

export function shouldLogQueries(): boolean {
  if (process.env.DB_LOG_QUERIES === "true") return true;
  if (process.env.DB_LOG_QUERIES === "false") return false;
  return getDatabaseRuntime() === "development";
}

export function getPrismaLogLevels(): Array<"query" | "info" | "warn" | "error"> {
  if (process.env.DB_LOG_QUERIES === "true") {
    return ["query", "warn", "error"];
  }
  if (getDatabaseRuntime() === "development") {
    return ["warn", "error"];
  }
  return ["error"];
}

export function getConnectionLimit(): number | undefined {
  if (isServerlessRuntime()) {
    return 1;
  }
  return undefined;
}

export function getReadReplicaUrl(): string | undefined {
  return process.env.DATABASE_READ_REPLICA_URL;
}

export function validateDatabaseEnv(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!process.env.DATABASE_URL) {
    errors.push("DATABASE_URL is required");
  } else if (!process.env.DATABASE_URL.startsWith("postgresql://")) {
    errors.push("DATABASE_URL must be a PostgreSQL connection string");
  }

  if (process.env.NODE_ENV === "production") {
    if (!process.env.DIRECT_URL) {
      errors.push("DIRECT_URL is required in production for migrations");
    }
    if (process.env.DATABASE_URL?.includes("localhost") && !process.env.ALLOW_LOCAL_DB) {
      errors.push("Production should not use localhost DATABASE_URL");
    }
    if (
      process.env.DATABASE_URL &&
      !process.env.DATABASE_URL.includes("sslmode=") &&
      !process.env.DATABASE_URL.includes("supabase")
    ) {
      errors.push("Production DATABASE_URL should include SSL (sslmode=require)");
    }
  }

  return { valid: errors.length === 0, errors };
}
