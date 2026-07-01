export interface AiProvider {
  name: string;
  complete(prompt: string): Promise<string>;
}

const providers: AiProvider[] = [];

export function registerAiProvider(provider: AiProvider) {
  providers.push(provider);
}

export async function routeAiRequest(prompt: string, preferred?: string): Promise<string> {
  const ordered = preferred
    ? [...providers.filter((p) => p.name === preferred), ...providers.filter((p) => p.name !== preferred)]
    : providers;
  for (const provider of ordered) {
    try {
      return await provider.complete(prompt);
    } catch {
      continue;
    }
  }
  throw new Error("All AI providers failed");
}
