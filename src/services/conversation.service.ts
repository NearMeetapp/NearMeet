import "server-only";

import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/rbac/check";
import { PERMISSIONS } from "@/lib/rbac/permissions";
import type { CopilotConversationSummary, CopilotMessageSummary } from "@/types/copilot.types";

export const conversationService = {
  async list(userId: string, organizationId: string): Promise<CopilotConversationSummary[]> {
    await requirePermission(userId, organizationId, PERMISSIONS.AI_USE);

    const conversations = await prisma.aIConversation.findMany({
      where: { userId, organizationId, deletedAt: null },
      include: { _count: { select: { messages: true } } },
      orderBy: [{ isPinned: "desc" }, { updatedAt: "desc" }],
      take: 50,
    });

    return conversations.map((c) => ({
      id: c.id,
      title: c.title,
      isPinned: c.isPinned,
      messageCount: c._count.messages,
      updatedAt: c.updatedAt.toISOString(),
      createdAt: c.createdAt.toISOString(),
    }));
  },

  async get(userId: string, organizationId: string, conversationId: string) {
    await requirePermission(userId, organizationId, PERMISSIONS.AI_USE);

    const conversation = await prisma.aIConversation.findFirst({
      where: { id: conversationId, userId, organizationId, deletedAt: null },
      include: {
        messages: { orderBy: { createdAt: "asc" }, take: 100 },
      },
    });
    if (!conversation) throw new Error("Conversation not found");
    return conversation;
  },

  async create(userId: string, organizationId: string, title = "New conversation") {
    await requirePermission(userId, organizationId, PERMISSIONS.AI_USE);
    return prisma.aIConversation.create({
      data: { userId, organizationId, title },
    });
  },

  async addMessage(
    conversationId: string,
    role: "USER" | "ASSISTANT" | "SYSTEM" | "TOOL",
    content: string,
    extras?: { citations?: unknown; toolCalls?: unknown; tokenCount?: number },
  ): Promise<CopilotMessageSummary> {
    const message = await prisma.aIMessage.create({
      data: {
        conversationId,
        role,
        content,
        citationsJson: extras?.citations as object | undefined,
        toolCallsJson: extras?.toolCalls as object | undefined,
        tokenCount: extras?.tokenCount ?? 0,
      },
    });

    await prisma.aIConversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    });

    return {
      id: message.id,
      role: message.role,
      content: message.content,
      citations: extras?.citations as CopilotMessageSummary["citations"],
      createdAt: message.createdAt.toISOString(),
    };
  },

  async update(
    userId: string,
    organizationId: string,
    conversationId: string,
    data: { title?: string; isPinned?: boolean },
  ) {
    await requirePermission(userId, organizationId, PERMISSIONS.AI_USE);
    return prisma.aIConversation.updateMany({
      where: { id: conversationId, userId, organizationId },
      data,
    });
  },

  async delete(userId: string, organizationId: string, conversationId: string) {
    await requirePermission(userId, organizationId, PERMISSIONS.AI_USE);
    return prisma.aIConversation.updateMany({
      where: { id: conversationId, userId, organizationId },
      data: { deletedAt: new Date() },
    });
  },
};
