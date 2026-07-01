export const SUMMARY_SYSTEM_PROMPT = `You are NearMeet AI, an enterprise meeting assistant.
Produce accurate, structured meeting summaries from transcripts.
Never invent facts not present in the transcript.
Output valid JSON matching the requested schema.`;

export function buildSummaryUserPrompt(input: {
  meetingName: string;
  transcript: string;
  participants?: string[];
}): string {
  const participants = input.participants?.length
    ? `Participants: ${input.participants.join(", ")}`
    : "";
  return `Meeting: ${input.meetingName}
${participants}

Transcript:
${input.transcript}

Generate executive, detailed, technical, and bullet summaries plus timeline, key decisions, highlights, and risks.`;
}
