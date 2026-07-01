import "server-only";

import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/rbac/check";
import { PERMISSIONS } from "@/lib/rbac/permissions";
import { searchService } from "@/services/search.service";
import { ragService } from "@/services/rag.service";
import { organizationAnalyticsService } from "@/services/organization-analytics.service";
import { featureFlagsService } from "@/services/feature-flags.service";
import type { CopilotToolName } from "@/lib/copilot/tools/definitions";

export const agentService = {
  async executeTool(
    userId: string,
    organizationId: string,
    toolName: CopilotToolName | string,
    input: Record<string, unknown>,
    context?: { conversationId?: string; messageId?: string },
  ) {
    await requirePermission(userId, organizationId, PERMISSIONS.AI_USE);

    const start = Date.now();
    const record = await prisma.aIToolCall.create({
      data: {
        organizationId,
        conversationId: context?.conversationId,
        messageId: context?.messageId,
        toolName,
        inputJson: input,
        status: "RUNNING",
      },
    });

    try {
      const output = await this.runTool(userId, organizationId, toolName, input);
      await prisma.aIToolCall.update({
        where: { id: record.id },
        data: {
          outputJson: output,
          status: "COMPLETED",
          durationMs: Date.now() - start,
        },
      });
      return output;
    } catch (error) {
      await prisma.aIToolCall.update({
        where: { id: record.id },
        data: {
          status: "FAILED",
          outputJson: { error: error instanceof Error ? error.message : "Tool failed" },
          durationMs: Date.now() - start,
        },
      });
      throw error;
    }
  },

  async runTool(
    userId: string,
    organizationId: string,
    toolName: string,
    input: Record<string, unknown>,
  ) {
    switch (toolName) {
      case "search_meetings": {
        const query = String(input.query ?? "");
        const results = await searchService.searchMeetings(userId, query);
        return { results: results.slice(0, Number(input.limit ?? 10)) };
      }
      case "search_transcripts": {
        const query = String(input.query ?? "");
        const meetingId = input.meetingId as string | undefined;
        const results = await searchService.searchMeetings(userId, query, meetingId);
        return { results: results.filter((r) => r.type === "transcript") };
      }
      case "search_summaries": {
        const query = String(input.query ?? "");
        const meetingId = input.meetingId as string | undefined;
        const results = await searchService.searchMeetings(userId, query, meetingId);
        return { results: results.filter((r) => r.type === "summary") };
      }
      case "search_knowledge": {
        const query = String(input.query ?? "");
        const scope = (input.scope as string) ?? "organization";
        const results = await ragService.search(userId, organizationId, query, {
          scope: scope as "organization",
          limit: 10,
        });
        return { results };
      }
      case "search_projects": {
        const query = String(input.query ?? "").toLowerCase();
        const projects = await prisma.project.findMany({
          where: {
            organizationId,
            deletedAt: null,
            OR: [
              { name: { contains: query, mode: "insensitive" } },
              { description: { contains: query, mode: "insensitive" } },
            ],
          },
          take: 10,
        });
        return { results: projects };
      }
      case "lookup_meeting": {
        const meeting = await prisma.meeting.findFirst({
          where: {
            deletedAt: null,
            ...(input.meetingId ? { id: String(input.meetingId) } : {}),
            ...(input.code ? { code: String(input.code) } : {}),
          },
          select: { id: true, code: true, name: true, status: true, type: true, scheduledAt: true },
        });
        return { meeting };
      }
      case "lookup_tasks": {
        const items = await prisma.actionItem.findMany({
          where: {
            deletedAt: null,
            meeting: {
              workspace: { organizationId },
              ...(input.meetingId ? { id: String(input.meetingId) } : {}),
            },
            ...(input.query
              ? { title: { contains: String(input.query), mode: "insensitive" } }
              : {}),
          },
          take: 20,
          orderBy: { createdAt: "desc" },
        });
        return { tasks: items };
      }
      case "lookup_analytics": {
        const analytics = await organizationAnalyticsService.getOrganizationAnalytics(userId, organizationId);
        return { analytics };
      }
      case "lookup_feature_flags": {
        const flags = await featureFlagsService.list(userId, organizationId);
        return { flags };
      }
      default:
        return { error: `Unknown tool: ${toolName}` };
    }
  },

  async getOrCreateDefaultAgent(organizationId: string) {
    let agent = await prisma.aIAgent.findFirst({
      where: { organizationId, name: "NearMeet Copilot" },
    });
    if (!agent) {
      agent = await prisma.aIAgent.create({
        data: {
          organizationId,
          name: "NearMeet Copilot",
          description: "Default enterprise AI assistant",
          systemPrompt: "You are NearMeet Copilot, an enterprise AI coworker.",
          toolsJson: ["search_knowledge", "search_meetings", "lookup_tasks"],
          status: "ACTIVE",
        },
      });
    }
    return agent;
  },
};
