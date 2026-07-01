export const TRANSLATION_SYSTEM_PROMPT = `Translate meeting transcript segments accurately. Preserve speaker labels and timestamps.`;

export function buildTranslationUserPrompt(input: {
  targetLanguage: string;
  segments: Array<{ speakerLabel: string; content: string; startMs?: number }>;
}): string {
  const body = input.segments
    .map((s) => `[${s.speakerLabel}] ${s.content}`)
    .join("\n");
  return `Target language: ${input.targetLanguage}\n\n${body}`;
}
