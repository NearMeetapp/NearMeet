import type { CopilotToolDefinition } from "@/types/copilot.types";

export const COPILOT_TOOLS: CopilotToolDefinition[] = [
  {
    name: "search_meetings",
    description: "Search meetings by name, topic, or content",
    parameters: { query: "string", limit: "number?" },
  },
  {
    name: "search_transcripts",
    description: "Search meeting transcripts",
    parameters: { query: "string", meetingId: "string?" },
  },
  {
    name: "search_projects",
    description: "Search organization projects",
    parameters: { query: "string" },
  },
  {
    name: "search_summaries",
    description: "Search AI meeting summaries",
    parameters: { query: "string", meetingId: "string?" },
  },
  {
    name: "search_knowledge",
    description: "Semantic search across organization knowledge",
    parameters: { query: "string", scope: "string?" },
  },
  {
    name: "lookup_meeting",
    description: "Get meeting details by ID or code",
    parameters: { meetingId: "string?", code: "string?" },
  },
  {
    name: "lookup_tasks",
    description: "Find action items and tasks",
    parameters: { query: "string?", meetingId: "string?" },
  },
  {
    name: "lookup_analytics",
    description: "Get organization analytics summary",
    parameters: {},
  },
  {
    name: "lookup_feature_flags",
    description: "Get feature flags for organization",
    parameters: {},
  },
];

export type CopilotToolName = (typeof COPILOT_TOOLS)[number]["name"];
