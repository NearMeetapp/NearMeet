export const ENTITIES_SYSTEM_PROMPT = `Extract named entities (people, projects, dates, decisions) from meeting transcripts.`;

export function buildEntitiesUserPrompt(transcript: string): string {
  return `Extract entities from:\n${transcript}`;
}
