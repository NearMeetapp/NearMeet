import "server-only";

import { z } from "zod";

export const copilotChatSchema = z.object({
  organizationId: z.string().uuid(),
  conversationId: z.string().uuid().optional(),
  message: z.string().min(1).max(8000),
  scope: z.enum(["organization", "meeting", "project", "workspace", "team"]).optional(),
  meetingId: z.string().uuid().optional(),
  projectId: z.string().uuid().optional(),
});

export const knowledgeSearchSchema = z.object({
  organizationId: z.string().uuid(),
  query: z.string().min(1).max(500),
  scope: z.enum(["organization", "meeting", "project", "workspace", "team"]).default("organization"),
  meetingId: z.string().uuid().optional(),
  projectId: z.string().uuid().optional(),
  workspaceId: z.string().uuid().optional(),
  limit: z.number().int().min(1).max(50).default(10),
});

export const conversationUpdateSchema = z.object({
  organizationId: z.string().uuid(),
  conversationId: z.string().uuid(),
  title: z.string().min(1).max(200).optional(),
  isPinned: z.boolean().optional(),
});

export const workflowCreateSchema = z.object({
  organizationId: z.string().uuid(),
  name: z.string().min(1).max(200),
  slug: z.string().min(1).max(100).optional(),
  description: z.string().max(1000).optional(),
  triggerType: z.string().default("manual"),
  steps: z.array(z.object({
    name: z.string(),
    action: z.string(),
    config: z.record(z.unknown()).optional(),
  })).min(1),
});

export const workflowRunSchema = z.object({
  organizationId: z.string().uuid(),
  workflowId: z.string().uuid(),
  context: z.record(z.unknown()).optional(),
});

export const promptExecuteSchema = z.object({
  organizationId: z.string().uuid(),
  promptSlug: z.string().min(1),
  content: z.string().min(1).max(50_000),
});

export const indexMeetingSchema = z.object({
  organizationId: z.string().uuid(),
  meetingId: z.string().uuid(),
});

export const entityGraphQuerySchema = z.object({
  organizationId: z.string().uuid(),
  entityType: z.string().optional(),
  entityId: z.string().optional(),
  limit: z.number().int().min(1).max(100).default(50),
});
