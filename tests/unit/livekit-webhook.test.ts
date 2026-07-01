import { describe, expect, it, vi } from "vitest";

const receive = vi.fn();

vi.mock("livekit-server-sdk", () => ({
  WebhookReceiver: class {
    receive(body: string, header?: string) {
      return receive(body, header);
    }
  },
}));

vi.mock("@/lib/livekit/recording", () => ({
  syncRecordingFromEgress: vi.fn(),
}));

vi.mock("@/lib/livekit/audit", () => ({
  logLiveKitWebhook: vi.fn(),
}));

vi.mock("@/lib/livekit/cache", () => ({
  cacheSet: vi.fn(),
  livekitCacheKeys: { webhookLastReceived: () => "webhook:last" },
}));

vi.mock("@/lib/livekit/rooms", () => ({
  invalidateRoomCache: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  prisma: {
    meeting: { updateMany: vi.fn() },
    meetingParticipant: { findFirst: vi.fn(), update: vi.fn() },
    meetingEvent: { create: vi.fn() },
    activityLog: { create: vi.fn() },
  },
}));

import { handleLiveKitWebhookEvent } from "@/lib/livekit/webhooks";

describe("livekit webhooks", () => {
  it("handles room_started and updates meeting", async () => {
    const { prisma } = await import("@/lib/db");
    await handleLiveKitWebhookEvent({
      event: "room_started",
      room: {
        sid: "RM_123",
        name: "ABC12-DEFG",
        metadata: JSON.stringify({
          meetingId: "550e8400-e29b-41d4-a716-446655440000",
          hostWallet: "host.near",
          meetingType: "INSTANT",
          visibility: "PUBLIC",
          createdBy: "user-1",
        }),
      },
    } as never);

    expect(prisma.meeting.updateMany).toHaveBeenCalled();
  });

  it("requires authorization header for processing pipeline", async () => {
    const { verifyAndProcessWebhook } = await import("@/lib/livekit/webhooks");
    await expect(
      verifyAndProcessWebhook("{}", null, receive),
    ).rejects.toThrow("Missing LiveKit authorization header");
  });
});
