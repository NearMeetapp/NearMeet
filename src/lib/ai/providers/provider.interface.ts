export type AIProviderName = "openai" | "anthropic" | "google" | "grok" | "local";

export interface AIUsageMetrics {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  costUsd?: number;
  modelName: string;
  provider: AIProviderName;
}

export interface StructuredGenerateOptions<T> {
  systemPrompt: string;
  userPrompt: string;
  schemaName: string;
  schema: Record<string, unknown>;
  temperature?: number;
  maxOutputTokens?: number;
  parse: (raw: unknown) => T;
}

export interface StreamGenerateOptions {
  systemPrompt: string;
  userPrompt: string;
  temperature?: number;
  maxOutputTokens?: number;
}

export interface AIProviderResult<T> {
  data: T;
  usage: AIUsageMetrics;
  raw?: unknown;
}

export interface AIProvider {
  readonly name: AIProviderName;
  isAvailable(): boolean;
  generateStructured<T>(options: StructuredGenerateOptions<T>): Promise<AIProviderResult<T>>;
  generateStream(options: StreamGenerateOptions): AsyncGenerator<string, AIUsageMetrics>;
}
