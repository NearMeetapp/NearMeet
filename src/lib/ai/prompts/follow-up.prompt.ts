export const FOLLOW_UP_SYSTEM_PROMPT = `You are NearMeet AI. Draft professional follow-up communications after meetings.`;

export function buildFollowUpUserPrompt(input: {
  meetingName: string;
  summary: string;
  actionItems?: string[];
  channel?: "email" | "slack" | "teams";
}): string {
  const channel = input.channel ?? "email";
  const items = input.actionItems?.length
    ? `\nAction items:\n${input.actionItems.join("\n")}`
    : "";
  return `Meeting: ${input.meetingName}
Channel: ${channel}

Summary:
${input.summary}
${items}

Draft a follow-up ${channel} message, meeting recap, and next meeting suggestions.`;
}
