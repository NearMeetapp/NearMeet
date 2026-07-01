import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("livekit-server-sdk", () => {
  const TrackSource = {
    CAMERA: 1,
    MICROPHONE: 2,
    SCREEN_SHARE: 3,
    SCREEN_SHARE_AUDIO: 4,
  };

  class AccessToken {
    identity?: string;
    ttl: string | number = "2h";
    private grants: unknown[] = [];

    constructor(
      public apiKey?: string,
      public apiSecret?: string,
      options?: { identity?: string; ttl?: string | number; metadata?: string; name?: string },
    ) {
      this.identity = options?.identity;
      this.ttl = options?.ttl ?? "2h";
    }

    addGrant(grant: unknown) {
      this.grants.push(grant);
    }

    async toJwt() {
      return `mock-jwt-${this.identity}`;
    }
  }

  return { AccessToken, TrackSource };
});

vi.mock("@/lib/livekit/config", () => ({
  livekitEnv: {
    apiKey: "test-key",
    apiSecret: "test-secret",
    wsUrl: "wss://test.livekit.cloud",
  },
  livekitDefaults: { tokenTtl: "2h", cacheTtlMs: 30_000, healthCacheTtlMs: 15_000 },
}));

import { generateLiveKitToken } from "@/lib/livekit/token";

describe("livekit token generation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("generates host token with room grant", async () => {
    const result = await generateLiveKitToken({
      roomName: "ABC12-DEFG",
      identity: "user-1",
      name: "Alice",
      role: "HOST",
      meetingId: "meeting-1",
      walletAddress: "alice.near",
    });

    expect(result.token).toBe("mock-jwt-user-1");
    expect(result.serverUrl).toBe("wss://test.livekit.cloud");
    expect(result.role).toBe("HOST");
    expect(result.expiresAt).toBeTruthy();
  });

  it("generates participant token", async () => {
    const result = await generateLiveKitToken({
      roomName: "ABC12-DEFG",
      identity: "user-2",
      name: "Bob",
      role: "PARTICIPANT",
      meetingId: "meeting-1",
      walletAddress: "bob.near",
      waitingRoom: true,
    });

    expect(result.token).toContain("user-2");
    expect(result.role).toBe("PARTICIPANT");
  });
});
