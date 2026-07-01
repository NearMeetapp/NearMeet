import { describe, expect, it } from "vitest";

describe("copilot module exports", () => {
  it("exports copilot services", async () => {
    const { copilotService } = await import("@/services/copilot.service");
    const { ragService } = await import("@/services/rag.service");
    const { knowledgeService } = await import("@/services/knowledge.service");
    const { workflowService, automationService } = await import("@/services/workflow.service");
    const { conversationService } = await import("@/services/conversation.service");
    const { graphService, entityService } = await import("@/services/graph.service");
    const { agentService } = await import("@/services/agent.service");
    const { embeddingService } = await import("@/services/embedding.service");

    expect(copilotService.chat).toBeTypeOf("function");
    expect(ragService.search).toBeTypeOf("function");
    expect(knowledgeService.indexMeeting).toBeTypeOf("function");
    expect(workflowService.list).toBeTypeOf("function");
    expect(automationService.runWorkflow).toBeTypeOf("function");
    expect(conversationService.list).toBeTypeOf("function");
    expect(graphService.getGraph).toBeTypeOf("function");
    expect(entityService.extractFromMeeting).toBeTypeOf("function");
    expect(agentService.executeTool).toBeTypeOf("function");
    expect(embeddingService.embed).toBeTypeOf("function");
  });

  it("exports copilot hooks", async () => {
    const hooks = await import("@/hooks/copilot");
    expect(hooks.useCopilot).toBeTypeOf("function");
    expect(hooks.useAIChat).toBeTypeOf("function");
    expect(hooks.useKnowledgeSearch).toBeTypeOf("function");
    expect(hooks.useWorkflow).toBeTypeOf("function");
    expect(hooks.useOrganizationMemory).toBeTypeOf("function");
    expect(hooks.useEntityGraph).toBeTypeOf("function");
  });
});

describe("copilot RAG retrieval logic", () => {
  it("builds context within limits", async () => {
    const { ragService } = await import("@/services/rag.service");
    const context = ragService.buildContext([
      {
        chunkId: "1",
        sourceId: "s1",
        title: "Standup",
        content: "Decision: ship v1",
        chunkType: "DECISION",
        score: 0.9,
        topics: [],
        keywords: [],
      },
    ]);
    expect(context).toContain("Standup");
    expect(context).toContain("ship v1");
  });

  it("converts search results to citations", async () => {
    const { ragService } = await import("@/services/rag.service");
    const citations = ragService.toCitations([
      {
        chunkId: "c1",
        sourceId: "s1",
        title: "Sprint Planning",
        content: "Agreed on timeline",
        chunkType: "SUMMARY",
        score: 0.85,
        meetingId: "m1",
        topics: [],
        keywords: [],
      },
    ]);
    expect(citations[0]?.title).toBe("Sprint Planning");
    expect(citations[0]?.href).toContain("m1");
  });
});

describe("copilot permission codes", () => {
  it("uses AI_USE permission for copilot", async () => {
    const { PERMISSIONS, roleHasPermission } = await import("@/lib/rbac/permissions");
    expect(PERMISSIONS.AI_USE).toBe("ai.use");
    expect(roleHasPermission("MEMBER", PERMISSIONS.AI_USE)).toBe(true);
    expect(roleHasPermission("GUEST", PERMISSIONS.AI_USE)).toBe(false);
  });
});
