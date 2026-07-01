import "server-only";

import {
  extractOutputText,
  extractUsage,
  getDefaultModel,
  getOpenAIClient,
} from "@/lib/ai/responses";
import type {
  AIProvider,
  AIProviderResult,
  AIUsageMetrics,
  StreamGenerateOptions,
  StructuredGenerateOptions,
} from "@/lib/ai/providers/provider.interface";
import { estimateCostUsd } from "@/lib/ai/utils/cost";
import { withAIRetry } from "@/lib/ai/utils/retry";

export class OpenAIProvider implements AIProvider {
  readonly name = "openai" as const;

  isAvailable(): boolean {
    return !!getOpenAIClient();
  }

  async generateStructured<T>(
    options: StructuredGenerateOptions<T>,
  ): Promise<AIProviderResult<T>> {
    const client = getOpenAIClient();
    if (!client) {
      throw new Error("OpenAI API key is not configured");
    }

    const model = getDefaultModel();

    const response = await withAIRetry(() =>
      client.responses.create({
        model,
        input: [
          { role: "system", content: options.systemPrompt },
          { role: "user", content: options.userPrompt },
        ],
        text: {
          format: {
            type: "json_schema",
            name: options.schemaName,
            schema: options.schema,
            strict: true,
          },
        },
        temperature: options.temperature ?? 0.2,
        max_output_tokens: options.maxOutputTokens ?? 4096,
      }),
    );

    const rawText = extractOutputText(response);
    let parsed: unknown;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      throw new Error("Failed to parse structured AI response");
    }

    const usage = extractUsage(response);
    const data = options.parse(parsed);

    return {
      data,
      usage: {
        promptTokens: usage.promptTokens,
        completionTokens: usage.completionTokens,
        totalTokens: usage.totalTokens,
        costUsd: estimateCostUsd(model, usage.promptTokens, usage.completionTokens),
        modelName: model,
        provider: "openai",
      },
      raw: parsed,
    };
  }

  async *generateStream(
    options: StreamGenerateOptions,
  ): AsyncGenerator<string, AIUsageMetrics> {
    const client = getOpenAIClient();
    if (!client) {
      throw new Error("OpenAI API key is not configured");
    }

    const model = getDefaultModel();
    const stream = await client.responses.create({
      model,
      input: [
        { role: "system", content: options.systemPrompt },
        { role: "user", content: options.userPrompt },
      ],
      stream: true,
      temperature: options.temperature ?? 0.3,
      max_output_tokens: options.maxOutputTokens ?? 4096,
    });

    let promptTokens = 0;
    let completionTokens = 0;

    for await (const event of stream) {
      if (event.type === "response.output_text.delta") {
        const delta = (event as { delta?: string }).delta;
        if (delta) yield delta;
      }
      if (event.type === "response.completed") {
        const completed = event as {
          response?: { usage?: { input_tokens?: number; output_tokens?: number } };
        };
        promptTokens = completed.response?.usage?.input_tokens ?? 0;
        completionTokens = completed.response?.usage?.output_tokens ?? 0;
      }
    }

    return {
      promptTokens,
      completionTokens,
      totalTokens: promptTokens + completionTokens,
      costUsd: estimateCostUsd(model, promptTokens, completionTokens),
      modelName: model,
      provider: "openai",
    };
  }
}

export const openaiProvider = new OpenAIProvider();
