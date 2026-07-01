/**
 * Validates required environment variables for the target deployment environment.
 * Usage: pnpm ops:validate-env [--staging|--production]
 */

const required = {
  development: ["DATABASE_URL", "JWT_SECRET", "NEXT_PUBLIC_APP_URL", "LIVEKIT_API_KEY"],
  staging: [
    "DATABASE_URL",
    "DIRECT_URL",
    "JWT_SECRET",
    "NEXT_PUBLIC_APP_URL",
    "LIVEKIT_API_KEY",
    "LIVEKIT_API_SECRET",
    "LIVEKIT_URL",
    "RESEND_API_KEY",
  ],
  production: [
    "DATABASE_URL",
    "DIRECT_URL",
    "JWT_SECRET",
    "NEXT_PUBLIC_APP_URL",
    "LIVEKIT_API_KEY",
    "LIVEKIT_API_SECRET",
    "LIVEKIT_URL",
    "LIVEKIT_WEBHOOK_SECRET",
    "RESEND_API_KEY",
    "RESEND_FROM_EMAIL",
  ],
} as const;

const warnings: Record<keyof typeof required, string[]> = {
  development: [],
  production: ["OPENAI_API_KEY", "NEXT_PUBLIC_NEAR_CONTRACT_ID", "SENTRY_DSN"],
  staging: ["SENTRY_DSN"],
};

type EnvTarget = keyof typeof required;

function getTarget(): EnvTarget {
  if (process.argv.includes("--production")) return "production";
  if (process.argv.includes("--staging")) return "staging";
  return "development";
}

function main() {
  const target = getTarget();
  const keys = required[target];
  const missing = keys.filter((k) => !process.env[k]?.trim());
  const warnKeys = warnings[target];
  const missingWarn = warnKeys.filter((k) => !process.env[k]?.trim());

  if (missing.length > 0) {
    console.error(`[validate-env] Missing required variables for ${target}:`);
    missing.forEach((k) => console.error(`  - ${k}`));
    process.exit(1);
  }

  if (missingWarn.length > 0) {
    console.warn(`[validate-env] Recommended variables not set for ${target}:`);
    missingWarn.forEach((k) => console.warn(`  - ${k}`));
  }

  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32) {
    console.error("[validate-env] JWT_SECRET must be at least 32 characters");
    process.exit(1);
  }

  console.log(`[validate-env] Environment validation passed (${target})`);
}

main();
