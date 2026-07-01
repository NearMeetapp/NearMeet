import { z } from "zod";

export const meetingIdSchema = z.string().uuid();

export const generateSummarySchema = z.object({
  meetingId: meetingIdSchema,
  stream: z.boolean().optional(),
});

export const generateTranscriptSchema = z.object({
  meetingId: meetingIdSchema,
  segments: z
    .array(
      z.object({
        speakerLabel: z.string().min(1),
        speakerId: z.string().optional(),
        content: z.string().min(1),
        startMs: z.number().int().nonnegative(),
        endMs: z.number().int().nonnegative(),
        language: z.string().optional(),
        confidence: z.number().min(0).max(1).optional(),
      }),
    )
    .optional(),
});

export const generateInsightsSchema = z.object({
  meetingId: meetingIdSchema,
});

export const generateActionItemsSchema = z.object({
  meetingId: meetingIdSchema,
});

export const searchMeetingSchema = z.object({
  query: z.string().min(1).max(500),
  meetingId: meetingIdSchema.optional(),
});

export const updateActionItemSchema = z.object({
  id: z.string().uuid(),
  title: z.string().optional(),
  description: z.string().optional(),
  owner: z.string().optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).optional(),
  status: z.enum(["OPEN", "IN_PROGRESS", "DONE", "CANCELLED"]).optional(),
  deadline: z.string().datetime().nullable().optional(),
});

export const translationJobSchema = z.object({
  meetingId: meetingIdSchema,
  targetLanguage: z.string().min(2).max(10),
  sourceLanguage: z.string().min(2).max(10).optional(),
});
