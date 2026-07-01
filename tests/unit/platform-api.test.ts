import { describe, expect, it } from "vitest";

import { hashApiKey, hasScope, generatePkcePair } from "@/platform/api/auth";
import { signWebhookPayload, verifyWebhookSignature } from "@/platform/webhooks/signing";
import { OPENAPI_SPEC } from "@/platform/openapi/spec";
import { createOAuthAppSchema, createPublicApiKeySchema } from "@/lib/validations/platform.schema";
import { OAUTH_SCOPES, PLATFORM_WEBHOOK_EVENTS } from "@/types/platform.types";

describe("platform API auth", () => {
  it("hashes API keys deterministically", () => {
    const h1 = hashApiKey("test-key");
    const h2 = hashApiKey("test-key");
    expect(h1).toBe(h2);
    expect(h1).toHaveLength(64);
  });

  it("checks scopes with wildcards", () => {
    expect(hasScope({ type: "api_key", scopes: ["read:meetings"] }, "read:meetings")).toBe(true);
    expect(hasScope({ type: "api_key", scopes: ["read:*"] }, "read:meetings")).toBe(true);
    expect(hasScope({ type: "api_key", scopes: ["write:meetings"] }, "read:meetings")).toBe(false);
  });

  it("generates PKCE pair", () => {
    const { verifier, challenge } = generatePkcePair();
    expect(verifier.length).toBeGreaterThan(20);
    expect(challenge.length).toBeGreaterThan(20);
  });
});

describe("webhook signing", () => {
  it("signs and verifies payloads", () => {
    const secret = "whsec_test";
    const payload = '{"event":"meeting.started"}';
    const ts = Math.floor(Date.now() / 1000);
    const sig = signWebhookPayload(secret, payload, ts);
    expect(verifyWebhookSignature(secret, payload, sig, ts)).toBe(true);
    expect(verifyWebhookSignature(secret, payload, "bad", ts)).toBe(false);
  });
});

describe("openapi spec", () => {
  it("defines v1 paths", () => {
    expect(OPENAPI_SPEC.openapi).toBe("3.1.0");
    expect(OPENAPI_SPEC.paths["/organizations"]).toBeDefined();
    expect(OPENAPI_SPEC.paths["/meetings"]).toBeDefined();
  });
});

describe("platform constants", () => {
  it("defines oauth scopes", () => {
    expect(OAUTH_SCOPES).toContain("read:meetings");
    expect(PLATFORM_WEBHOOK_EVENTS).toContain("meeting.started");
  });
});

describe("platform validation", () => {
  const orgId = "00000000-0000-4000-a000-000000000099";

  it("validates oauth app create", () => {
    const parsed = createOAuthAppSchema.parse({
      organizationId: orgId,
      name: "My App",
      redirectUris: ["https://example.com/callback"],
      scopes: ["read:meetings"],
    });
    expect(parsed.name).toBe("My App");
  });

  it("validates public api key create", () => {
    const parsed = createPublicApiKeySchema.parse({
      organizationId: orgId,
      name: "Prod Key",
      scopes: ["read:organizations"],
    });
    expect(parsed.scopes).toContain("read:organizations");
  });
});
