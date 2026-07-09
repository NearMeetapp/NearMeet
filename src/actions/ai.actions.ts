"use server";

import { revalidatePath } from "next/cache";

import { getServerSession } from "@/lib/auth/get-session";
import {
  generateActionItemsSchema,
  generateInsightsSchema,
  generateSummarySchema,
  generateTranscriptSchema,
  searchMeetingSchema,
  updateActionItemSchema,
} from "@/lib/validations/ai.schema";
import { aiService } from "@/services/ai.service";
import { actionItemService } from "@/services/action-item.service";
import { insightService } from "@/services/insight.service";
import { searchService } from "@/services/search.service";
import { summaryService } from "@/services/summary.service";
import { transcriptService } from "@/services/transcript.service";

async function requireUserId(): Promise<string> {
  const session = await getServerSession();
  if (!session) throw new Error("Unauthorized");
  return session.userId;
}

function requireAI() {
  aiService.assertEnabled();
}

export async function generateSummary(raw: unknown) {
  requireAI();
  const userId = await requireUserId();
  aiService.assertRateLimit(userId);
  const { meetingId } = generateSummarySchema.parse(raw);

  await aiService.enqueueJob(meetingId, userId, "SUMMARY");
  const summary = await summaryService.generate(meetingId, userId);

  revalidatePath(`/dashboard/meetings/${meetingId}`);
  return { success: true, summary };
}

export async function generateTranscript(raw: unknown) {
  requireAI();
  await requireUserId();
  const input = generateTranscriptSchema.parse(raw);

  const result = await transcriptService.processIngestion(
    input.meetingId,
    input.segments ?? [],
  );

  revalidatePath(`/dashboard/meetings/${input.meetingId}`);
  return { success: true, ...result };
}

export async function generateInsights(raw: unknown) {
  requireAI();
  const userId = await requireUserId();
  aiService.assertRateLimit(userId);
  const { meetingId } = generateInsightsSchema.parse(raw);

  await aiService.enqueueJob(meetingId, userId, "INSIGHTS");
  const insights = await insightService.generate(meetingId, userId);

  return { success: true, insights };
}

export async function generateActionItems(raw: unknown) {
  requireAI();
  const userId = await requireUserId();
  aiService.assertRateLimit(userId);
  const { meetingId } = generateActionItemsSchema.parse(raw);

  await aiService.enqueueJob(meetingId, userId, "ACTION_ITEMS");
  const items = await actionItemService.generate(meetingId, userId);

  return { success: true, items };
}

export async function searchMeeting(raw: unknown) {
  requireAI();
  const userId = await requireUserId();
  const input = searchMeetingSchema.parse(raw);
  const results = await searchService.semanticSearch(
    userId,
    input.query,
    input.meetingId,
  );
  return { success: true, results };
}

export async function updateActionItem(raw: unknown) {
  requireAI();
  const userId = await requireUserId();
  const input = updateActionItemSchema.parse(raw);
  const { id, deadline, ...rest } = input;
  const item = await actionItemService.update(id, userId, {
    ...rest,
    deadline: deadline === undefined ? undefined : deadline ? new Date(deadline) : null,
  });
  return { success: true, item };
}

export async function getAIUsageStats() {
  requireAI();
  const userId = await requireUserId();
  return aiService.getUsageStats(userId);
}
