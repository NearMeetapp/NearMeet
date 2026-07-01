import { describe, expect, it } from "vitest";

import {
  generateActionItemsSchema,
  generateSummarySchema,
  searchMeetingSchema,
} from "@/lib/validations/ai.schema";
import { estimateCostUsd } from "@/lib/ai/utils/cost";

describe("AI integration contract", () => {
  it("validates summary generation payload", () => {
    const result = generateSummarySchema.safeParse({
      meetingId: "550e8400-e29b-41d4-a716-446655440000",
    });
    expect(result.success).toBe(true);
  });

  it("validates search payload", () => {
    const result = searchMeetingSchema.safeParse({ query: "standup" });
    expect(result.success).toBe(true);
  });

  it("validates action items payload", () => {
    const result = generateActionItemsSchema.safeParse({
      meetingId: "550e8400-e29b-41d4-a716-446655440000",
    });
    expect(result.success).toBe(true);
  });

  it("estimates OpenAI cost", () => {
    const cost = estimateCostUsd("gpt-4o-mini", 1000, 500);
    expect(cost).toBeGreaterThan(0);
  });
});
