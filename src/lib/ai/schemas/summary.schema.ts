import { z } from "zod";

export const summaryOutputSchema = z.object({
  executiveSummary: z.string(),
  detailedSummary: z.string(),
  technicalSummary: z.string(),
  bulletSummary: z.string(),
  timeline: z.array(z.object({ time: z.string(), event: z.string() })),
  keyDecisions: z.array(z.string()),
  highlights: z.array(z.string()),
  risks: z.array(z.string()),
});

export const actionItemsOutputSchema = z.object({
  items: z.array(
    z.object({
      title: z.string(),
      description: z.string(),
      owner: z.string().nullable(),
      priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]),
      deadline: z.string().nullable(),
      confidence: z.number().min(0).max(1),
    }),
  ),
});

export const transcriptChunkSchema = z.object({
  segments: z.array(
    z.object({
      speakerLabel: z.string(),
      content: z.string(),
      startMs: z.number().int().nonnegative(),
      endMs: z.number().int().nonnegative(),
      confidence: z.number().min(0).max(1).optional(),
    }),
  ),
});

export const insightsOutputSchema = z.object({
  speakingTime: z.record(z.string(), z.number()),
  participation: z.record(z.string(), z.number()),
  topics: z.array(z.string()),
  keywords: z.array(z.string()),
  importantMoments: z.array(z.object({ time: z.string(), description: z.string() })),
  meetingHealth: z.object({
    score: z.number().min(0).max(100),
    notes: z.string(),
  }),
  engagementScore: z.number().min(0).max(100),
});

export const translationOutputSchema = z.object({
  targetLanguage: z.string(),
  segments: z.array(
    z.object({
      original: z.string(),
      translated: z.string(),
      startMs: z.number().optional(),
    }),
  ),
});

export type SummaryOutput = z.infer<typeof summaryOutputSchema>;
export type ActionItemsOutput = z.infer<typeof actionItemsOutputSchema>;
export type InsightsOutput = z.infer<typeof insightsOutputSchema>;

export const summaryJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "executiveSummary",
    "detailedSummary",
    "technicalSummary",
    "bulletSummary",
    "timeline",
    "keyDecisions",
    "highlights",
    "risks",
  ],
  properties: {
    executiveSummary: { type: "string" },
    detailedSummary: { type: "string" },
    technicalSummary: { type: "string" },
    bulletSummary: { type: "string" },
    timeline: {
      type: "array",
      items: {
        type: "object",
        properties: { time: { type: "string" }, event: { type: "string" } },
        required: ["time", "event"],
        additionalProperties: false,
      },
    },
    keyDecisions: { type: "array", items: { type: "string" } },
    highlights: { type: "array", items: { type: "string" } },
    risks: { type: "array", items: { type: "string" } },
  },
} as const;

export const actionItemsJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: ["items"],
  properties: {
    items: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "description", "owner", "priority", "deadline", "confidence"],
        properties: {
          title: { type: "string" },
          description: { type: "string" },
          owner: { type: ["string", "null"] },
          priority: { type: "string", enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"] },
          deadline: { type: ["string", "null"] },
          confidence: { type: "number" },
        },
      },
    },
  },
} as const;

export const insightsJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "speakingTime",
    "participation",
    "topics",
    "keywords",
    "importantMoments",
    "meetingHealth",
    "engagementScore",
  ],
  properties: {
    speakingTime: { type: "object", additionalProperties: { type: "number" } },
    participation: { type: "object", additionalProperties: { type: "number" } },
    topics: { type: "array", items: { type: "string" } },
    keywords: { type: "array", items: { type: "string" } },
    importantMoments: {
      type: "array",
      items: {
        type: "object",
        properties: { time: { type: "string" }, description: { type: "string" } },
        required: ["time", "description"],
        additionalProperties: false,
      },
    },
    meetingHealth: {
      type: "object",
      properties: { score: { type: "number" }, notes: { type: "string" } },
      required: ["score", "notes"],
      additionalProperties: false,
    },
    engagementScore: { type: "number" },
  },
} as const;
