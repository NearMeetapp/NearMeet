export const ACTION_ITEMS_SYSTEM_PROMPT = `You are NearMeet AI. Extract actionable tasks from meeting transcripts.
Each item must have a clear owner when mentioned, priority, optional deadline, and confidence score.
Only include tasks explicitly discussed or clearly implied.`;

export function buildActionItemsUserPrompt(input: {
  meetingName: string;
  transcript: string;
  summary?: string;
}): string {
  const summaryBlock = input.summary ? `\nSummary:\n${input.summary}` : "";
  return `Meeting: ${input.meetingName}
${summaryBlock}

Transcript:
${input.transcript}

Extract action items with title, description, owner, priority, deadline (ISO date or null), and confidence (0-1).`;
}
