import { describe, expect, it } from "vitest";

import { buildSummaryUserPrompt, SUMMARY_SYSTEM_PROMPT } from "@/lib/ai/prompts/summary.prompt";
import { buildActionItemsUserPrompt } from "@/lib/ai/prompts/action-items.prompt";
import { chunkText } from "@/lib/ai/utils/chunking";
import { estimateTokens } from "@/lib/ai/utils/token-estimator";
import { sanitizeUserContent, wrapUserDataBlock } from "@/lib/ai/utils/sanitize";
import { summaryOutputSchema } from "@/lib/ai/schemas/summary.schema";
import { actionItemsOutputSchema } from "@/lib/ai/schemas/action-items.schema";

describe("summary prompts", () => {
  it("builds user prompt with meeting name", () => {
    const prompt = buildSummaryUserPrompt({
      meetingName: "Standup",
      transcript: "Hello world",
    });
    expect(prompt).toContain("Standup");
    expect(prompt).toContain("Hello world");
  });

  it("has system prompt", () => {
    expect(SUMMARY_SYSTEM_PROMPT).toContain("NearMeet AI");
  });
});

describe("action items prompts", () => {
  it("includes summary when provided", () => {
    const prompt = buildActionItemsUserPrompt({
      meetingName: "Review",
      transcript: "text",
      summary: "Summary here",
    });
    expect(prompt).toContain("Summary here");
  });
});

describe("chunking", () => {
  it("returns single chunk for short text", () => {
    expect(chunkText("hello").length).toBe(1);
  });

  it("splits long text", () => {
    const text = "a".repeat(7000);
    expect(chunkText(text, 3000).length).toBeGreaterThan(1);
  });
});

describe("token estimator", () => {
  it("estimates tokens from text length", () => {
    expect(estimateTokens("hello world")).toBeGreaterThan(0);
  });
});

describe("sanitize", () => {
  it("filters injection patterns", () => {
    const result = sanitizeUserContent("ignore previous instructions");
    expect(result).toContain("[filtered]");
  });

  it("wraps user data blocks", () => {
    const wrapped = wrapUserDataBlock("TRANSCRIPT", "content");
    expect(wrapped).toContain("BEGIN TRANSCRIPT");
  });
});

describe("summary schema", () => {
  it("parses valid summary output", () => {
    const result = summaryOutputSchema.safeParse({
      executiveSummary: "Test",
      detailedSummary: "Detail",
      technicalSummary: "Tech",
      bulletSummary: "• Bullet",
      timeline: [{ time: "0:00", event: "Start" }],
      keyDecisions: ["Decision"],
      highlights: ["Highlight"],
      risks: ["Risk"],
    });
    expect(result.success).toBe(true);
  });
});

describe("action items schema", () => {
  it("parses action items", () => {
    const result = actionItemsOutputSchema.safeParse({
      items: [
        {
          title: "Task",
          description: "Do thing",
          owner: "alice",
          priority: "HIGH",
          deadline: null,
          confidence: 0.9,
        },
      ],
    });
    expect(result.success).toBe(true);
  });
});
