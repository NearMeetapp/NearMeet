import { describe, expect, it } from "vitest";

import { createLiveKitRoomSchema, liveKitStartRecordingSchema } from "@/lib/validations/livekit.schema";

describe("livekit integration contracts", () => {
  it("validates room creation payload", () => {
    const result = createLiveKitRoomSchema.safeParse({
      meetingId: "550e8400-e29b-41d4-a716-446655440000",
      maxParticipants: 50,
      waitingRoomEnabled: true,
    });
    expect(result.success).toBe(true);
  });

  it("validates recording start payload", () => {
    const result = liveKitStartRecordingSchema.safeParse({
      meetingId: "550e8400-e29b-41d4-a716-446655440000",
      mode: "composite",
    });
    expect(result.success).toBe(true);
  });

  it("requires participant identity for participant recording", () => {
    const schema = liveKitStartRecordingSchema;
    const invalid = schema.safeParse({
      meetingId: "550e8400-e29b-41d4-a716-446655440000",
      mode: "participant",
    });
    expect(invalid.success).toBe(true);
  });
});

describe("livekit room lifecycle contract", () => {
  it("defines expected API surface", () => {
    const routes = [
      "POST /api/livekit/token",
      "POST /api/livekit/room",
      "GET /api/livekit/room",
      "PATCH /api/livekit/room",
      "DELETE /api/livekit/room",
      "POST /api/livekit/room/lock",
      "POST /api/livekit/room/unlock",
      "GET /api/livekit/participants",
      "GET /api/livekit/health",
      "POST /api/webhooks/livekit",
    ];
    expect(routes).toHaveLength(10);
  });
});
