import { describe, expect, it } from "vitest";

import {
  buildAuthMessage,
  getAuthRecipient,
  getDomainFromAuthMessage,
  nonceHexToBuffer,
  resolveAuthRecipient,
} from "@/lib/auth/message";
import { validateCsrfToken } from "@/lib/auth/csrf";
import { parseExpiryMs } from "@/lib/auth/session-utils";
import { verifySignatureSchema } from "@/lib/validations/auth.schema";
import { mapWalletIdToProvider } from "@/lib/near/wallet-provider-map";
import { checkRateLimit } from "@/utils/rate-limit";

describe("buildAuthMessage", () => {
  it("includes nonce and domain with stable timestamp", () => {
    const message = buildAuthMessage("abc123", "nearmeet.app", 1000);
    expect(message).toContain("Nonce: abc123");
    expect(message).toContain("Domain: nearmeet.app");
    expect(message).toContain("Timestamp: 1000");
  });
});

describe("getAuthRecipient", () => {
  it("extracts hostname from URL", () => {
    expect(getAuthRecipient("https://nearmeet.app/dashboard")).toBe("nearmeet.app");
  });
});

describe("resolveAuthRecipient", () => {
  it("uses the Vercel host while the custom domain is not attached", () => {
    expect(resolveAuthRecipient("https://nearmeet.live", "near-meet-ashy.vercel.app")).toBe(
      "near-meet-ashy.vercel.app",
    );
  });

  it("keeps the configured domain for unknown hosts", () => {
    expect(resolveAuthRecipient("https://nearmeet.live", "evil.example")).toBe("nearmeet.live");
  });
});

describe("getDomainFromAuthMessage", () => {
  it("reads the signed domain", () => {
    const message = buildAuthMessage("abc123", "near-meet-ashy.vercel.app", 1000);
    expect(getDomainFromAuthMessage(message)).toBe("near-meet-ashy.vercel.app");
  });
});

describe("nonceHexToBuffer", () => {
  it("converts 32-byte hex nonce", () => {
    const hex = "a".repeat(64);
    const buffer = nonceHexToBuffer(hex);
    expect(buffer.length).toBe(32);
  });

  it("rejects invalid length", () => {
    expect(() => nonceHexToBuffer("abcd")).toThrow("Invalid nonce length");
  });
});

describe("CSRF", () => {
  it("validates matching tokens", () => {
    const token = "a".repeat(64);
    expect(validateCsrfToken(token, token)).toBe(true);
  });

  it("rejects mismatched tokens", () => {
    expect(validateCsrfToken("aaa", "bbb")).toBe(false);
  });
});

describe("verifySignatureSchema", () => {
  it("parses valid payload", () => {
    const result = verifySignatureSchema.safeParse({
      walletAddress: "alice.testnet",
      signature: "sig",
      publicKey: "ed25519:abc",
      nonce: "a".repeat(64),
    });
    expect(result.success).toBe(true);
  });
});

describe("mapWalletIdToProvider", () => {
  it("maps known wallet ids", () => {
    expect(mapWalletIdToProvider("my-near-wallet")).toBe("MY_NEAR_WALLET");
    expect(mapWalletIdToProvider("meteor-wallet")).toBe("METEOR");
    expect(mapWalletIdToProvider("unknown")).toBe("OTHER");
  });
});

describe("checkRateLimit", () => {
  it("allows requests within limit", () => {
    const key = `test-${Date.now()}`;
    const result = checkRateLimit(key, 3, 60_000);
    expect(result.allowed).toBe(true);
  });
});

describe("parseExpiryMs", () => {
  it("parses day suffix", () => {
    expect(parseExpiryMs("7d")).toBe(7 * 24 * 60 * 60 * 1000);
  });
});
