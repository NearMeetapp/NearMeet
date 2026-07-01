import { describe, expect, it } from "vitest";

import { cosineSimilarity, deduplicateByContent, rankChunks } from "@/lib/copilot/vector/math";
import { MockEmbeddingProvider } from "@/lib/copilot/vector/mock-embedding.provider";
import { buildCopilotUserPrompt, ENTERPRISE_PROMPTS } from "@/lib/copilot/prompts/enterprise.prompts";
import { sanitizePromptInput, filterSensitiveOutput } from "@/lib/copilot/security/sanitize";
import { COPILOT_TOOLS } from "@/lib/copilot/tools/definitions";
import {
  copilotChatSchema,
  knowledgeSearchSchema,
  workflowCreateSchema,
} from "@/lib/validations/copilot.schema";

describe("copilot vector math", () => {
  it("computes cosine similarity", () => {
    expect(cosineSimilarity([1, 0], [1, 0])).toBeCloseTo(1);
    expect(cosineSimilarity([1, 0], [0, 1])).toBeCloseTo(0);
  });

  it("deduplicates similar content", () => {
    const items = [
      { content: "Team discussed NEAR integration progress today", score: 0.9 },
      { content: "Team discussed NEAR integration progress today in standup", score: 0.8 },
      { content: "Unrelated budget review", score: 0.7 },
    ];
    const deduped = deduplicateByContent(items);
    expect(deduped).toHaveLength(2);
  });

  it("ranks chunks with type boost", () => {
    const ranked = rankChunks([
      { score: 0.8, chunkType: "TRANSCRIPT" },
      { score: 0.79, chunkType: "DECISION" },
    ]);
    expect(ranked[0]?.chunkType).toBe("DECISION");
  });
});

describe("mock embedding provider", () => {
  it("returns deterministic vectors", async () => {
    const provider = new MockEmbeddingProvider();
    const a = await provider.embed("hello world");
    const b = await provider.embed("hello world");
    const c = await provider.embed("different text");
    expect(a.vector).toEqual(b.vector);
    expect(a.vector).not.toEqual(c.vector);
    expect(a.dimensions).toBe(384);
  });

  it("embeds batches", async () => {
    const provider = new MockEmbeddingProvider();
    const results = await provider.embedBatch(["a", "b"]);
    expect(results).toHaveLength(2);
  });
});

describe("copilot prompts and security", () => {
  it("has enterprise prompt library", () => {
    expect(Object.keys(ENTERPRISE_PROMPTS).length).toBeGreaterThanOrEqual(10);
    expect(ENTERPRISE_PROMPTS.executive_summary.slug).toBe("executive-summary");
  });

  it("builds user prompt with context", () => {
    const prompt = buildCopilotUserPrompt("What were the decisions?", "Decision: deploy to testnet");
    expect(prompt).toContain("deploy to testnet");
    expect(prompt).toContain("decisions");
  });

  it("sanitizes sensitive patterns", () => {
    const input = sanitizePromptInput("password: secret123 api_key: abc");
    expect(input).not.toContain("secret123");
    expect(filterSensitiveOutput("token api_key: xyz")).not.toContain("xyz");
  });
});

describe("copilot tools", () => {
  it("defines required tools", () => {
    const names = COPILOT_TOOLS.map((t) => t.name);
    expect(names).toContain("search_meetings");
    expect(names).toContain("search_knowledge");
    expect(names).toContain("lookup_tasks");
  });
});

describe("copilot validation schemas", () => {
  const orgId = "00000000-0000-4000-a000-000000000099";

  it("validates chat input", () => {
    const parsed = copilotChatSchema.parse({
      organizationId: orgId,
      message: "Find action items",
    });
    expect(parsed.message).toBe("Find action items");
  });

  it("validates knowledge search", () => {
    const parsed = knowledgeSearchSchema.parse({
      organizationId: orgId,
      query: "NEAR contract",
    });
    expect(parsed.limit).toBe(10);
  });

  it("validates workflow create", () => {
    const parsed = workflowCreateSchema.parse({
      organizationId: orgId,
      name: "Post Meeting",
      steps: [{ name: "Summary", action: "ai.generate_summary" }],
    });
    expect(parsed.steps).toHaveLength(1);
  });
});
