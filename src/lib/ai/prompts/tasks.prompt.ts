export const TASKS_SYSTEM_PROMPT = `Extract discrete tasks from meeting content. Return structured task list.`;

export function buildTasksUserPrompt(transcript: string): string {
  return `Extract tasks from:\n${transcript}`;
}
