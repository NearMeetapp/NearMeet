import { describe, expect, it } from "vitest";

import { buildVideoGrantForRole, normalizeLiveKitRole, roleCanAdmin } from "@/lib/livekit/permissions";
import { buildRoomName, computeTokenExpiry, isLiveKitRetryableError, mapEgressStatusToRecordingStatus, parseRoomMetadata, serializeRoomMetadata } from "@/lib/livekit/utils";
import { decodeLiveKitDataMessage, encodeLiveKitDataMessage, LIVEKIT_DATA_TOPICS } from "@/lib/livekit/data-channels";
import { generateTokenSchema } from "@/lib/validations/livekit.schema";

describe("livekit permissions", () => {
  it("grants host admin and publish rights", () => {
    const grant = buildVideoGrantForRole("HOST", "ABC12-DEFG");
    expect(grant.video.roomAdmin).toBe(true);
    expect(grant.video.canPublish).toBe(true);
    expect(grant.video.roomRecord).toBe(true);
  });

  it("restricts viewer publish", () => {
    const grant = buildVideoGrantForRole("VIEWER", "ABC12-DEFG");
    expect(grant.video.canPublish).toBe(false);
    expect(grant.video.canSubscribe).toBe(true);
  });

  it("blocks participant in waiting room", () => {
    const grant = buildVideoGrantForRole("PARTICIPANT", "ABC12-DEFG", { waitingRoom: true });
    expect(grant.video.canPublish).toBe(false);
    expect(grant.video.canSubscribe).toBe(false);
  });

  it("normalizes creator to host", () => {
    expect(normalizeLiveKitRole("PARTICIPANT", true)).toBe("HOST");
  });

  it("checks admin roles", () => {
    expect(roleCanAdmin("HOST")).toBe(true);
    expect(roleCanAdmin("PARTICIPANT")).toBe(false);
  });
});

describe("livekit utils", () => {
  it("builds room name from meeting code", () => {
    expect(buildRoomName("7fh3k-9dls")).toBe("7FH3K-9DLS");
  });

  it("serializes and parses room metadata", () => {
    const metadata = {
      meetingId: "m-1",
      hostWallet: "wallet.near",
      meetingType: "INSTANT",
      visibility: "PUBLIC",
      createdBy: "user-1",
    };
    const raw = serializeRoomMetadata(metadata);
    expect(parseRoomMetadata(raw)).toEqual(metadata);
  });

  it("computes token expiry", () => {
    const expiry = computeTokenExpiry("1h");
    expect(new Date(expiry).getTime()).toBeGreaterThan(Date.now());
  });

  it("maps egress status", () => {
    expect(mapEgressStatusToRecordingStatus("EGRESS_ACTIVE")).toBe("RECORDING");
    expect(mapEgressStatusToRecordingStatus("EGRESS_COMPLETE")).toBe("COMPLETED");
  });

  it("detects retryable errors", () => {
    expect(isLiveKitRetryableError(new Error("503 unavailable"))).toBe(true);
    expect(isLiveKitRetryableError(new Error("validation failed"))).toBe(false);
  });
});

describe("livekit data channels", () => {
  it("encodes and decodes messages", () => {
    const bytes = encodeLiveKitDataMessage(
      LIVEKIT_DATA_TOPICS.CHAT,
      "chat.message",
      "meeting-1",
      "user-1",
      { text: "hello" },
    );
    const decoded = decodeLiveKitDataMessage(bytes);
    expect(decoded?.topic).toBe("chat");
    expect(decoded?.payload).toEqual({ text: "hello" });
  });
});

describe("livekit validation", () => {
  it("validates token request", () => {
    const result = generateTokenSchema.safeParse({
      meetingId: "550e8400-e29b-41d4-a716-446655440000",
      role: "HOST",
    });
    expect(result.success).toBe(true);
  });
});
