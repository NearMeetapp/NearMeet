export interface CopilotCitation {
  chunkId: string;
  sourceId: string;
  title: string;
  snippet: string;
  score: number;
  meetingId?: string;
  projectId?: string;
  href?: string;
}

export interface CopilotMessageSummary {
  id: string;
  role: "USER" | "ASSISTANT" | "SYSTEM" | "TOOL";
  content: string;
  citations?: CopilotCitation[];
  createdAt: string;
}

export interface CopilotConversationSummary {
  id: string;
  title: string;
  isPinned: boolean;
  messageCount: number;
  updatedAt: string;
  createdAt: string;
}

export interface KnowledgeSearchResult {
  chunkId: string;
  sourceId: string;
  title: string;
  content: string;
  chunkType: string;
  score: number;
  meetingId?: string;
  projectId?: string;
  workspaceId?: string;
  topics: string[];
  keywords: string[];
}

export interface WorkflowSummary {
  id: string;
  name: string;
  slug: string;
  description?: string;
  status: string;
  triggerType: string;
  runCount: number;
  createdAt: string;
}

export interface WorkflowRunSummary {
  id: string;
  workflowId: string;
  workflowName: string;
  status: string;
  startedAt?: string;
  completedAt?: string;
  stepCount: number;
}

export interface EntityNode {
  id: string;
  entityType: string;
  name: string;
  metadata?: Record<string, unknown>;
}

export interface EntityEdge {
  id: string;
  sourceId: string;
  targetId: string;
  relationType: string;
  weight: number;
}

export interface EntityGraph {
  nodes: EntityNode[];
  edges: EntityEdge[];
}

export interface CopilotToolDefinition {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
}

export interface CopilotChatResponse {
  conversationId: string;
  message: CopilotMessageSummary;
  citations: CopilotCitation[];
}

export type KnowledgeSearchScope =
  | "organization"
  | "meeting"
  | "project"
  | "workspace"
  | "team";
