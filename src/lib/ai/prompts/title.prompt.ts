export const TITLE_SYSTEM_PROMPT = `Generate a concise professional meeting title (max 80 chars) from the description or agenda.`;

export function buildTitleUserPrompt(name: string, description?: string): string {
  return `Current title: ${name}
Description: ${description ?? "N/A"}
Suggest an improved title.`;
}
