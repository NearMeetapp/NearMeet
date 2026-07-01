import "server-only";

import { env } from "@/config/env";

export const aiConfig = {
  provider: env.AI_PROVIDER,
  model: env.OPENAI_MODEL,
  maxOutputTokens: env.AI_MAX_OUTPUT_TOKENS,
  enabled: env.AI_ENABLED === "true",
  rateLimitPerMinute: env.AI_RATE_LIMIT_PER_MINUTE,
} as const;

export function getOpenAIApiKey(): string | undefined {
  return env.OPENAI_API_KEY;
}

export function isAIConfigured(): boolean {
  return aiConfig.enabled && !!getOpenAIApiKey();
}
