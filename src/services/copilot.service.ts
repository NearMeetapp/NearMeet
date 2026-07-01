import "server-only";

import {
  buildCopilotUserPrompt,
  buildPromptExecutionInput,
  COPILOT_SYSTEM_PROMPT,
  ENTERPRISE_PROMPTS,
  type EnterprisePromptSlug,
} from "@/lib/copilot/prompts/enterprise.prompts";
import { filterSensitiveOutput, sanitizePromptInput } from "@/lib/copilot/security/sanitize";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/rbac/check";
import { PERMISSIONS } from "@/lib/rbac/permissions";
import { agentService } from "@/services/agent.service";
import { auditService } from "@/services/audit.service";
import { conversationService } from "@/services/conversation.service";
import { ragService } from "@/services/rag.service";
import type { CopilotChatResponse, CopilotCitation } from "@/types/copilot.types";

function selectTool(query: string): string | null {
  const q = query.toLowerCase();
  if (q.includes("action item") || q.includes("task")) return "lookup_tasks";
  if (q.includes("meeting") && (q.includes("find") || q.includes("search"))) return "search_meetings";
  if (q.includes("project")) return "search_projects";
  if (q.includes("analytics") || q.includes("usage")) return "lookup_analytics";
  if (q.includes("feature flag")) return "lookup_feature_flags";
  return null;
}

function generateResponse(query: string, context: string, toolOutput?: unknown): string {
  const sanitized = sanitizePromptInput(query);
  let response = "";

  if (toolOutput && typeof toolOutput === "object") {
    const data = toolOutput as Record<string, unknown>;
    if (Array.isArray(data.results)) {
      response = `I found ${data.results.length} result(s) related to your query.\n\n`;
      for (const item of data.results.slice(0, 5)) {
        const r = item as Record<string, unknown>;
        response += `- ${r.meetingName ?? r.title ?? r.name ?? JSON.stringify(r).slice(0, 100)}\n`;
      }
    } else if (Array.isArray(data.tasks)) {
      response = `Here are ${data.tasks.length} action item(s):\n\n`;
      for (const t of data.tasks.slice(0, 5)) {
        const task = t as { title: string; status: string };
        response += `- [${task.status}] ${task.title}\n`;
      }
    }
  }

  if (!response && context) {
    response = `Based on your organization's knowledge base:\n\n${context.slice(0, 2000)}\n\nRegarding your question "${sanitized}": I've retrieved relevant context above.`;
  }

  if (!response) {
    response = `I searched your organization's knowledge but couldn't find specific matches for "${sanitized}". Try asking about a specific meeting, project, or action items.`;
  }

  return filterSensitiveOutput(response);
}

export const copilotService = {
  async chat(
    userId: string,
    organizationId: string,
    message: string,
    options: {
      conversationId?: string;
      meetingId?: string;
      projectId?: string;
      scope?: string;
    } = {},
  ): Promise<CopilotChatResponse> {
    await requirePermission(userId, organizationId, PERMISSIONS.AI_USE);

    const sanitized = sanitizePromptInput(message);
    let conversationId = options.conversationId;

    if (!conversationId) {
      const conv = await conversationService.create(userId, organizationId, sanitized.slice(0, 80));
      conversationId = conv.id;
    }

    await conversationService.addMessage(conversationId, "USER", sanitized);

    const searchResults = await ragService.search(userId, organizationId, sanitized, {
      meetingId: options.meetingId,
      projectId: options.projectId,
      scope: (options.scope as "organization") ?? "organization",
      limit: 8,
    });
    const citations: CopilotCitation[] = ragService.toCitations(searchResults);
    const context = ragService.buildContext(searchResults);

    let toolOutput: unknown;
    const toolName = selectTool(sanitized);
    if (toolName) {
      toolOutput = await agentService.executeTool(userId, organizationId, toolName, {
        query: sanitized,
        meetingId: options.meetingId,
      }, { conversationId });
    }

    const assistantContent = generateResponse(sanitized, context, toolOutput);
    const assistantMessage = await conversationService.addMessage(
      conversationId,
      "ASSISTANT",
      assistantContent,
      { citations, tokenCount: Math.ceil(assistantContent.length / 4) },
    );

    await auditService.logOrganization({
      userId,
      organizationId,
      action: "CREATE",
      category: "copilot",
      entityType: "AIConversation",
      entityId: conversationId,
      metadata: { queryLength: sanitized.length, citationCount: citations.length },
    });

    return {
      conversationId,
      message: assistantMessage,
      citations,
    };
  },

  async search(userId: string, organizationId: string, query: string, options = {}) {
    return ragService.search(userId, organizationId, query, options);
  },

  async executePrompt(
    userId: string,
    organizationId: string,
    promptSlug: string,
    content: string,
  ) {
    await requirePermission(userId, organizationId, PERMISSIONS.AI_USE);

    const slug = promptSlug as EnterprisePromptSlug;
    if (!(slug in ENTERPRISE_PROMPTS)) {
      throw new Error(`Unknown prompt: ${promptSlug}`);
    }

    const start = Date.now();
    const execution = await prisma.promptExecution.create({
      data: {
        organizationId,
        userId,
        promptSlug,
        inputJson: { contentLength: content.length },
        status: "RUNNING",
      },
    });

    const { system, user } = buildPromptExecutionInput(slug, sanitizePromptInput(content));
    const output = filterSensitiveOutput(
      `[${ENTERPRISE_PROMPTS[slug].name}]\n\n${user}\n\n---\nGenerated using: ${system}`,
    );

    await prisma.promptExecution.update({
      where: { id: execution.id },
      data: {
        outputJson: { text: output },
        status: "COMPLETED",
        tokenCount: Math.ceil(output.length / 4),
        durationMs: Date.now() - start,
      },
    });

    return { executionId: execution.id, output };
  },

  getSystemPrompt() {
    return COPILOT_SYSTEM_PROMPT;
  },

  buildPrompt(query: string, context: string) {
    return buildCopilotUserPrompt(query, context);
  },
};
