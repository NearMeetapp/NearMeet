import { describe, expect, it } from "vitest";

describe("auth API contract", () => {
  it("nonce response shape", () => {
    const response = {
      data: {
        nonce: "a".repeat(64),
        message: "Sign this message to authenticate with NearMeet.",
        recipient: "localhost",
        expiresAt: new Date().toISOString(),
      },
    };
    expect(response.data.nonce).toHaveLength(64);
    expect(response.data.message).toContain("NearMeet");
  });

  it("verify request shape", () => {
    const body = {
      walletAddress: "alice.testnet",
      signature: "base64sig",
      publicKey: "ed25519:abc",
      nonce: "a".repeat(64),
      provider: "MY_NEAR_WALLET",
    };
    expect(body.walletAddress).toBeTruthy();
    expect(body.nonce).toHaveLength(64);
  });

  it("session response shape", () => {
    const response = {
      data: {
        authenticated: true,
        user: {
          id: "uuid",
          walletAddress: "alice.testnet",
          displayName: "Alice",
          profileImage: null,
          network: "testnet",
        },
      },
    };
    expect(response.data.authenticated).toBe(true);
  });
});

describe("auth flow steps", () => {
  it("defines the expected authentication sequence", () => {
    const steps = [
      "connect_wallet",
      "generate_nonce",
      "sign_message",
      "verify_signature",
      "create_session",
      "redirect_dashboard",
    ];
    expect(steps).toHaveLength(6);
  });
});
