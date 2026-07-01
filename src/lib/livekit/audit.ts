import "server-only";

import { prisma } from "@/lib/db";

export async function logLiveKitAudit(
  action: string,
  meetingId: string | null,
  userId: string | null,
  metadata?: Record<string, unknown>,
  description?: string,
): Promise<void> {
  await prisma.activityLog.create({
    data: {
      userId: userId ?? undefined,
      meetingId: meetingId ?? undefined,
      action: `livekit.${action}`,
      description,
      metadata: metadata ?? undefined,
    },
  });
}

export async function logLiveKitWebhook(
  event: string,
  meetingId: string | null,
  payload: Record<string, unknown>,
): Promise<void> {
  await logLiveKitAudit("webhook.received", meetingId, null, {
    event,
    ...payload,
  });
}

export async function logLiveKitError(
  context: string,
  error: unknown,
  meetingId?: string | null,
): Promise<void> {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`[livekit] ${context}:`, error);
  await logLiveKitAudit(
    "error",
    meetingId ?? null,
    null,
    { context, message },
    `LiveKit error in ${context}`,
  ).catch(() => undefined);
}
