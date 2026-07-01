"use server";

import { revalidatePath } from "next/cache";

import { getServerSession } from "@/lib/auth/get-session";
import {
  copilotChatSchema,
  conversationUpdateSchema,
  entityGraphQuerySchema,
  indexMeetingSchema,
  knowledgeSearchSchema,
  promptExecuteSchema,
  workflowCreateSchema,
  workflowRunSchema,
} from "@/lib/validations/copilot.schema";
import { automationService, workflowService } from "@/services/workflow.service";
import { conversationService } from "@/services/conversation.service";
import { copilotService } from "@/services/copilot.service";
import { entityService, graphService } from "@/services/graph.service";
import { knowledgeService } from "@/services/knowledge.service";
import { ragService } from "@/services/rag.service";

async function requireUserId(): Promise<string> {
  const session = await getServerSession();
  if (!session) throw new Error("Unauthorized");
  return session.userId;
}

export async function copilotChatAction(raw: unknown) {
  const userId = await requireUserId();
  const input = copilotChatSchema.parse(raw);
  const result = await copilotService.chat(userId, input.organizationId, input.message, {
    conversationId: input.conversationId,
    meetingId: input.meetingId,
    projectId: input.projectId,
    scope: input.scope,
  });
  revalidatePath("/dashboard/copilot");
  return { success: true, ...result };
}

export async function knowledgeSearchAction(raw: unknown) {
  const userId = await requireUserId();
  const input = knowledgeSearchSchema.parse(raw);
  const results = await ragService.search(userId, input.organizationId, input.query, {
    scope: input.scope,
    meetingId: input.meetingId,
    projectId: input.projectId,
    workspaceId: input.workspaceId,
    limit: input.limit,
  });
  return { success: true, results };
}

export async function indexMeetingKnowledgeAction(raw: unknown) {
  const userId = await requireUserId();
  const input = indexMeetingSchema.parse(raw);
  const result = await knowledgeService.indexMeeting(userId, input.organizationId, input.meetingId);
  await entityService.extractFromMeeting(userId, input.organizationId, input.meetingId);
  return { success: true, ...result };
}

export async function listConversationsAction(organizationId: string) {
  const userId = await requireUserId();
  const conversations = await conversationService.list(userId, organizationId);
  return { success: true, conversations };
}

export async function updateConversationAction(raw: unknown) {
  const userId = await requireUserId();
  const input = conversationUpdateSchema.parse(raw);
  await conversationService.update(userId, input.organizationId, input.conversationId, {
    title: input.title,
    isPinned: input.isPinned,
  });
  revalidatePath("/dashboard/copilot");
  return { success: true };
}

export async function deleteConversationAction(organizationId: string, conversationId: string) {
  const userId = await requireUserId();
  await conversationService.delete(userId, organizationId, conversationId);
  revalidatePath("/dashboard/copilot");
  return { success: true };
}

export async function createWorkflowAction(raw: unknown) {
  const userId = await requireUserId();
  const input = workflowCreateSchema.parse(raw);
  const workflow = await workflowService.create(userId, input.organizationId, {
    name: input.name,
    slug: input.slug,
    description: input.description,
    triggerType: input.triggerType,
    steps: input.steps,
  });
  revalidatePath("/dashboard/copilot/workflows");
  return { success: true, workflow };
}

export async function runWorkflowAction(raw: unknown) {
  const userId = await requireUserId();
  const input = workflowRunSchema.parse(raw);
  const run = await automationService.runWorkflow(
    userId,
    input.organizationId,
    input.workflowId,
    input.context ?? {},
  );
  return { success: true, runId: run.id };
}

export async function executePromptAction(raw: unknown) {
  const userId = await requireUserId();
  const input = promptExecuteSchema.parse(raw);
  const result = await copilotService.executePrompt(
    userId,
    input.organizationId,
    input.promptSlug,
    input.content,
  );
  return { success: true, ...result };
}

export async function getEntityGraphAction(raw: unknown) {
  const userId = await requireUserId();
  const input = entityGraphQuerySchema.parse(raw);
  const graph = await graphService.getGraph(userId, input.organizationId, {
    entityType: input.entityType,
    entityId: input.entityId,
    limit: input.limit,
  });
  return { success: true, graph };
}

export async function listKnowledgeSourcesAction(organizationId: string) {
  const userId = await requireUserId();
  const sources = await knowledgeService.listSources(userId, organizationId);
  return { success: true, sources };
}

export async function getKnowledgeTimelineAction(organizationId: string) {
  const userId = await requireUserId();
  const timeline = await knowledgeService.getTimeline(userId, organizationId);
  return { success: true, timeline };
}
