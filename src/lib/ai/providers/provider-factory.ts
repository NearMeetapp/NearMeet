import "server-only";

import { aiConfig } from "@/config/ai";
import { openaiProvider } from "@/lib/ai/providers/openai.provider";
import type { AIProvider, AIProviderName } from "@/lib/ai/providers/provider.interface";

const providers: Partial<Record<AIProviderName, AIProvider>> = {
  openai: openaiProvider,
};

export function getAIProvider(name?: AIProviderName): AIProvider {
  const providerName = name ?? aiConfig.provider;
  const provider = providers[providerName];
  if (!provider) {
    throw new Error(`AI provider "${providerName}" is not implemented`);
  }
  if (!provider.isAvailable()) {
    throw new Error(`AI provider "${providerName}" is not configured`);
  }
  return provider;
}

export function getAvailableProvider(): AIProvider | null {
  const provider = providers[aiConfig.provider];
  if (provider?.isAvailable()) return provider;
  if (openaiProvider.isAvailable()) return openaiProvider;
  return null;
}

export function registerAIProvider(name: AIProviderName, provider: AIProvider) {
  providers[name] = provider;
}
