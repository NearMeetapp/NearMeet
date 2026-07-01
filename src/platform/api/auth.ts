import "server-only";

import { createHash, randomBytes } from "node:crypto";

import { prisma } from "@/lib/db";
import type { PlatformAuthContext } from "@/types/platform.types";

export function hashApiKey(key: string): string {
  return createHash("sha256").update(key).digest("hex");
}

export function generateApiKey(): { raw: string; prefix: string; hash: string } {
  const raw = `nm_pub_${randomBytes(32).toString("hex")}`;
  return { raw, prefix: raw.slice(0, 16), hash: hashApiKey(raw) };
}

export function generateClientCredentials(): { clientId: string; clientSecret: string } {
  return {
    clientId: `nm_client_${randomBytes(16).toString("hex")}`,
    clientSecret: randomBytes(32).toString("hex"),
  };
}

export async function authenticateApiKey(
  authorizationHeader: string | null,
): Promise<PlatformAuthContext | null> {
  if (!authorizationHeader?.startsWith("Bearer ")) return null;
  const rawKey = authorizationHeader.slice(7).trim();
  if (!rawKey) return null;

  const hash = hashApiKey(rawKey);

  const publicKey = await prisma.publicApiKey.findFirst({
    where: { keyHash: hash, revokedAt: null },
  });
  if (publicKey) {
    if (publicKey.expiresAt && publicKey.expiresAt < new Date()) return null;
    await prisma.publicApiKey.update({
      where: { id: publicKey.id },
      data: { lastUsedAt: new Date() },
    });
    return {
      type: "api_key",
      organizationId: publicKey.organizationId ?? undefined,
      scopes: publicKey.scopes,
      keyPrefix: publicKey.prefix,
    };
  }

  const legacyKey = await prisma.apiKey.findFirst({
    where: { keyHash: hash, revokedAt: null, deletedAt: null },
  });
  if (legacyKey) {
    if (legacyKey.expiresAt && legacyKey.expiresAt < new Date()) return null;
    await prisma.apiKey.update({
      where: { id: legacyKey.id },
      data: { lastUsedAt: new Date() },
    });
    return {
      type: "api_key",
      userId: legacyKey.userId ?? undefined,
      organizationId: legacyKey.organizationId ?? undefined,
      scopes: legacyKey.scopes,
      keyPrefix: legacyKey.prefix,
    };
  }

  const oauthToken = await prisma.oAuthToken.findFirst({
    where: { accessToken: rawKey, revokedAt: null, expiresAt: { gt: new Date() } },
  });
  if (oauthToken) {
    return {
      type: "oauth",
      userId: oauthToken.userId,
      organizationId: oauthToken.organizationId ?? undefined,
      scopes: oauthToken.scopes,
    };
  }

  return null;
}

export function hasScope(ctx: PlatformAuthContext, required: string): boolean {
  if (ctx.scopes.includes("*") || ctx.scopes.includes(required)) return true;
  const [action] = required.split(":");
  return ctx.scopes.includes(`${action}:*`);
}

export function generatePkcePair(): { verifier: string; challenge: string } {
  const verifier = randomBytes(32).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  return { verifier, challenge };
}
