/** OpenAI GPT-4o-mini approximate pricing (USD per 1M tokens). */
const PRICING: Record<string, { input: number; output: number }> = {
  "gpt-4o-mini": { input: 0.15, output: 0.6 },
  "gpt-4o": { input: 2.5, output: 10 },
  "gpt-4.1-mini": { input: 0.4, output: 1.6 },
  "gpt-4.1": { input: 2.0, output: 8.0 },
};

export function estimateCostUsd(
  modelName: string,
  promptTokens: number,
  completionTokens: number,
): number {
  const rates = PRICING[modelName] ?? PRICING["gpt-4o-mini"]!;
  return (
    (promptTokens / 1_000_000) * rates.input +
    (completionTokens / 1_000_000) * rates.output
  );
}
