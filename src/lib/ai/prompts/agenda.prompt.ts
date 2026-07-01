export const AGENDA_SYSTEM_PROMPT = `You are NearMeet AI. Generate or improve meeting agendas.
Detect missing topics and suggest a structured agenda with time allocations.`;

export function buildAgendaUserPrompt(input: {
  meetingName: string;
  description?: string;
  durationMin?: number;
  existingAgenda?: string;
}): string {
  return `Meeting: ${input.meetingName}
Duration: ${input.durationMin ?? 60} minutes
Description: ${input.description ?? "N/A"}
Existing agenda: ${input.existingAgenda ?? "None"}

Generate an improved agenda and list any missing topics.`;
}
