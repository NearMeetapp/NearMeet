import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

/** Strip wrapping quotes Vercel/UI pastes sometimes leave on values. */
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

/** Ensure public app URLs are absolute (accepts host-only Vercel values). */
function normalizeHttpOrigin(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const trimmed = stripWrappingQuotes(value).replace(/\/$/, "");
  if (!trimmed) return undefined;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) return trimmed;
  return `https://${trimmed}`;
}

/**
 * LiveKit server SDK needs https/http. Cloud dashboards often copy wss/ws —
 * convert so createEnv + RoomServiceClient both succeed.
 */
function normalizeLiveKitHttpUrl(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const trimmed = stripWrappingQuotes(value);
  if (!trimmed) return undefined;
  if (trimmed.startsWith("wss://")) return `https://${trimmed.slice(6)}`;
  if (trimmed.startsWith("ws://")) return `http://${trimmed.slice(5)}`;
  return trimmed;
}

function normalizeLiveKitWsUrl(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const trimmed = stripWrappingQuotes(value);
  if (!trimmed) return undefined;
  if (trimmed.startsWith("https://")) return `wss://${trimmed.slice(8)}`;
  if (trimmed.startsWith("http://")) return `ws://${trimmed.slice(7)}`;
  return trimmed;
}

/**
 * Postgres URLs often fail z.string().url() when the password has # @ % etc.
 * Keep a loose check so createEnv does not crash the whole RSC/action tree.
 */
const postgresUrl = z
  .string()
  .min(1)
  .refine(
    (v) => v.startsWith("postgresql://") || v.startsWith("postgres://"),
    "Must be a postgres connection string",
  );

const PLACEHOLDER_DATABASE_URL =
  "postgresql://postgres:postgres@127.0.0.1:5432/nearmeet?schema=public";

const resolvedAppUrl =
  normalizeHttpOrigin(process.env.NEXT_PUBLIC_APP_URL) ??
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined) ??
  "http://localhost:3000";

const resolvedLiveKitHttp =
  normalizeLiveKitHttpUrl(process.env.LIVEKIT_URL) ??
  normalizeLiveKitHttpUrl(process.env.NEXT_PUBLIC_LIVEKIT_URL) ??
  "http://localhost:7880";

const resolvedLiveKitWs =
  normalizeLiveKitWsUrl(process.env.NEXT_PUBLIC_LIVEKIT_URL) ??
  normalizeLiveKitWsUrl(process.env.LIVEKIT_URL) ??
  "ws://localhost:7880";

export const env = createEnv({
  server: {
    DATABASE_URL: postgresUrl,
    DIRECT_URL: postgresUrl.optional(),
    DATABASE_READ_REPLICA_URL: postgresUrl.optional(),
    DB_SLOW_QUERY_MS: z.coerce.number().int().positive().default(200),
    DB_LOG_QUERIES: z.enum(["true", "false"]).optional(),
    JWT_SECRET: z.string().min(32),
    JWT_EXPIRES_IN: z.string().default("7d"),
    LIVEKIT_API_KEY: z.string().min(1),
    LIVEKIT_API_SECRET: z.string().min(1),
    LIVEKIT_URL: z.string().url(),
    LIVEKIT_WEBHOOK_SECRET: z.string().min(1),
    LIVEKIT_RECORDING_BUCKET: z.string().min(1),
    LIVEKIT_RECORDING_REGION: z.string().min(1),
    LIVEKIT_RECORDING_ACCESS_KEY: z.string().min(1),
    LIVEKIT_RECORDING_SECRET_KEY: z.string().min(1),
    RESEND_API_KEY: z.string().min(1).optional(),
    RESEND_FROM_EMAIL: z.string().min(3).optional(),
    OPENAI_API_KEY: z.string().optional(),
    OPENAI_MODEL: z.string().default("gpt-4o-mini"),
    AI_ENABLED: z.enum(["true", "false"]).default("false"),
    AI_PROVIDER: z.enum(["openai", "anthropic", "google", "grok", "local"]).default("openai"),
    AI_MAX_OUTPUT_TOKENS: z.coerce.number().int().positive().default(4096),
    AI_RATE_LIMIT_PER_MINUTE: z.coerce.number().int().positive().default(30),
    NEAR_PRIVATE_KEY: z.string().optional(),
    RATE_LIMIT_MAX: z.coerce.number().int().positive().default(100),
    RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(60000),
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    SENTRY_DSN: z.string().url().optional(),
    SENTRY_ENVIRONMENT: z.string().optional(),
    SENTRY_TRACES_SAMPLE_RATE: z.coerce.number().min(0).max(1).optional(),
    SENTRY_ENABLED: z.enum(["true", "false"]).optional(),
    LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
    APP_VERSION: z.string().optional(),
    GIT_COMMIT: z.string().optional(),
    BUILD_TIME: z.string().optional(),
    DEPLOY_ENV: z.enum(["local", "development", "staging", "production"]).optional(),
    REDIS_URL: z.string().url().optional(),
    STORAGE_PROVIDER: z.enum(["AWS_S3", "CLOUDFLARE_R2", "AZURE_BLOB", "GCS", "LOCAL"]).optional(),
    OTEL_ENABLED: z.enum(["true", "false"]).optional(),
    PRIMARY_REGION: z
      .enum(["US_EAST", "US_WEST", "EUROPE", "ASIA", "INDIA", "AUSTRALIA"])
      .optional(),
    LOG_SAMPLE_RATE: z.coerce.number().min(0).max(1).optional(),
    SUPABASE_URL: z.string().url().optional(),
    SUPABASE_PUBLISHABLE_KEY: z.string().optional(),
    SUPABASE_SECRET_KEY: z.string().optional(),
    SUPABASE_JWKS_URL: z.string().url().optional(),
  },
  client: {
    NEXT_PUBLIC_APP_URL: z.string().url(),
    NEXT_PUBLIC_APP_NAME: z.string().min(1).default("NearMeet"),
    NEXT_PUBLIC_NEAR_NETWORK: z.enum(["testnet", "mainnet"]).default("mainnet"),
    NEXT_PUBLIC_NEAR_CONTRACT_ID: z.string().optional(),
    NEXT_PUBLIC_LIVEKIT_URL: z.string().url(),
    NEXT_PUBLIC_ENABLE_SMART_CONTRACT: z
      .enum(["true", "false"])
      .default("false")
      .transform((v) => v === "true"),
    NEXT_PUBLIC_ENABLE_BACKGROUND_BLUR: z
      .enum(["true", "false"])
      .default("false")
      .transform((v) => v === "true"),
    NEXT_PUBLIC_ENABLE_RECORDING: z
      .enum(["true", "false"])
      .default("false")
      .transform((v) => v === "true"),
    NEXT_PUBLIC_ENABLE_WAITING_ROOM: z
      .enum(["true", "false"])
      .default("true")
      .transform((v) => v === "true"),
    NEXT_PUBLIC_ENABLE_EMAIL_INVITES: z
      .enum(["true", "false"])
      .default("false")
      .transform((v) => v === "true"),
    NEXT_PUBLIC_ENABLE_AI: z
      .enum(["true", "false"])
      .default("false")
      .transform((v) => v === "true"),
    NEXT_PUBLIC_ENABLE_ENTERPRISE: z
      .enum(["true", "false"])
      .default("false")
      .transform((v) => v === "true"),
    NEXT_PUBLIC_GA_ID: z.string().optional(),
    NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional(),
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().optional(),
  },
  runtimeEnv: {
    // Placeholder allows `next build` on Vercel before real Supabase URLs are set.
    // Runtime auth/meetings still require a real DATABASE_URL in Vercel env.
    DATABASE_URL: process.env.DATABASE_URL
      ? stripWrappingQuotes(process.env.DATABASE_URL)
      : PLACEHOLDER_DATABASE_URL,
    DIRECT_URL: process.env.DIRECT_URL
      ? stripWrappingQuotes(process.env.DIRECT_URL)
      : process.env.DATABASE_URL
        ? stripWrappingQuotes(process.env.DATABASE_URL)
        : PLACEHOLDER_DATABASE_URL,
    DATABASE_READ_REPLICA_URL: process.env.DATABASE_READ_REPLICA_URL
      ? stripWrappingQuotes(process.env.DATABASE_READ_REPLICA_URL)
      : undefined,
    DB_SLOW_QUERY_MS: process.env.DB_SLOW_QUERY_MS,
    DB_LOG_QUERIES: process.env.DB_LOG_QUERIES,
    JWT_SECRET:
      process.env.JWT_SECRET ??
      // Build/CI only — runtime sessions still need a real secret in Vercel.
      "dev-secret-key-minimum-32-characters-long",
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN ?? "7d",
    LIVEKIT_API_KEY: process.env.LIVEKIT_API_KEY ?? "devkey",
    LIVEKIT_API_SECRET: process.env.LIVEKIT_API_SECRET ?? "secret",
    LIVEKIT_URL: resolvedLiveKitHttp,
    LIVEKIT_WEBHOOK_SECRET:
      process.env.LIVEKIT_WEBHOOK_SECRET ?? "dev-webhook-secret-minimum-length",
    LIVEKIT_RECORDING_BUCKET: process.env.LIVEKIT_RECORDING_BUCKET ?? "nearmeet-recordings",
    LIVEKIT_RECORDING_REGION: process.env.LIVEKIT_RECORDING_REGION ?? "us-east-1",
    LIVEKIT_RECORDING_ACCESS_KEY: process.env.LIVEKIT_RECORDING_ACCESS_KEY ?? "dev",
    LIVEKIT_RECORDING_SECRET_KEY: process.env.LIVEKIT_RECORDING_SECRET_KEY ?? "dev",
    RESEND_API_KEY: process.env.RESEND_API_KEY ?? "re_dev_placeholder",
    RESEND_FROM_EMAIL: process.env.RESEND_FROM_EMAIL ?? "NearMeet <meetings@localhost>",
    OPENAI_API_KEY: process.env.OPENAI_API_KEY,
    OPENAI_MODEL: process.env.OPENAI_MODEL,
    AI_ENABLED: process.env.AI_ENABLED,
    AI_PROVIDER: process.env.AI_PROVIDER,
    AI_MAX_OUTPUT_TOKENS: process.env.AI_MAX_OUTPUT_TOKENS,
    AI_RATE_LIMIT_PER_MINUTE: process.env.AI_RATE_LIMIT_PER_MINUTE,
    NEAR_PRIVATE_KEY: process.env.NEAR_PRIVATE_KEY,
    RATE_LIMIT_MAX: process.env.RATE_LIMIT_MAX,
    RATE_LIMIT_WINDOW_MS: process.env.RATE_LIMIT_WINDOW_MS,
    NODE_ENV: process.env.NODE_ENV,
    NEXT_PUBLIC_APP_URL: resolvedAppUrl,
    NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
    NEXT_PUBLIC_NEAR_NETWORK: process.env.NEXT_PUBLIC_NEAR_NETWORK,
    NEXT_PUBLIC_NEAR_CONTRACT_ID: process.env.NEXT_PUBLIC_NEAR_CONTRACT_ID,
    NEXT_PUBLIC_LIVEKIT_URL: resolvedLiveKitWs,
    NEXT_PUBLIC_ENABLE_SMART_CONTRACT: process.env.NEXT_PUBLIC_ENABLE_SMART_CONTRACT,
    NEXT_PUBLIC_ENABLE_BACKGROUND_BLUR: process.env.NEXT_PUBLIC_ENABLE_BACKGROUND_BLUR,
    NEXT_PUBLIC_ENABLE_RECORDING: process.env.NEXT_PUBLIC_ENABLE_RECORDING,
    NEXT_PUBLIC_ENABLE_WAITING_ROOM: process.env.NEXT_PUBLIC_ENABLE_WAITING_ROOM,
    NEXT_PUBLIC_ENABLE_EMAIL_INVITES: process.env.NEXT_PUBLIC_ENABLE_EMAIL_INVITES,
    NEXT_PUBLIC_ENABLE_AI: process.env.NEXT_PUBLIC_ENABLE_AI,
    NEXT_PUBLIC_ENABLE_ENTERPRISE: process.env.NEXT_PUBLIC_ENABLE_ENTERPRISE,
    NEXT_PUBLIC_GA_ID: process.env.NEXT_PUBLIC_GA_ID,
    SENTRY_DSN: process.env.SENTRY_DSN,
    SENTRY_ENVIRONMENT: process.env.SENTRY_ENVIRONMENT,
    SENTRY_TRACES_SAMPLE_RATE: process.env.SENTRY_TRACES_SAMPLE_RATE,
    SENTRY_ENABLED: process.env.SENTRY_ENABLED,
    LOG_LEVEL: process.env.LOG_LEVEL,
    APP_VERSION: process.env.APP_VERSION,
    GIT_COMMIT: process.env.GIT_COMMIT,
    BUILD_TIME: process.env.BUILD_TIME,
    DEPLOY_ENV: process.env.DEPLOY_ENV,
    REDIS_URL: process.env.REDIS_URL,
    STORAGE_PROVIDER: process.env.STORAGE_PROVIDER,
    OTEL_ENABLED: process.env.OTEL_ENABLED,
    PRIMARY_REGION: process.env.PRIMARY_REGION,
    LOG_SAMPLE_RATE: process.env.LOG_SAMPLE_RATE,
    SUPABASE_URL: process.env.SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY: process.env.SUPABASE_PUBLISHABLE_KEY,
    SUPABASE_SECRET_KEY: process.env.SUPABASE_SECRET_KEY,
    SUPABASE_JWKS_URL: process.env.SUPABASE_JWKS_URL,
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  },
  emptyStringAsUndefined: true,
  skipValidation:
    process.env.SKIP_ENV_VALIDATION === "true" ||
    process.env.NEXT_PHASE === "phase-production-build",
});
