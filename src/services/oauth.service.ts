import "server-only";

import { randomBytes } from "node:crypto";

import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/rbac/check";
import { PERMISSIONS } from "@/lib/rbac/permissions";
import { auditService } from "@/services/audit.service";
import {
  generateApiKey,
  generateClientCredentials,
  generatePkcePair,
  hashApiKey,
} from "@/platform/api/auth";
import { OAUTH_SCOPES, type OAuthAppSummary, type PublicApiKeySummary } from "@/types/platform.types";

export const oauthService = {
  async ensureScopes() {
    for (const code of OAUTH_SCOPES) {
      await prisma.oAuthScope.upsert({
        where: { code },
        update: {},
        create: { code, name: code.replace(":", " "), description: `Scope: ${code}` },
      });
    }
  },

  async listApps(userId: string, organizationId: string): Promise<OAuthAppSummary[]> {
    await requirePermission(userId, organizationId, PERMISSIONS.API_TOKEN_MANAGE);
    const apps = await prisma.oAuthApplication.findMany({
      where: { OR: [{ organizationId }, { ownerId: userId }] },
      orderBy: { createdAt: "desc" },
    });
    return apps.map((a) => ({
      id: a.id,
      name: a.name,
      clientId: a.clientId,
      redirectUris: a.redirectUris,
      scopes: a.scopes,
      status: a.status,
      createdAt: a.createdAt.toISOString(),
    }));
  },

  async createApp(
    userId: string,
    organizationId: string,
    input: { name: string; redirectUris: string[]; scopes: string[]; description?: string },
  ) {
    await requirePermission(userId, organizationId, PERMISSIONS.API_TOKEN_MANAGE);
    const { clientId, clientSecret } = generateClientCredentials();
    const app = await prisma.oAuthApplication.create({
      data: {
        organizationId,
        ownerId: userId,
        name: input.name,
        description: input.description,
        clientId,
        clientSecret: hashApiKey(clientSecret),
        redirectUris: input.redirectUris,
        scopes: input.scopes,
      },
    });
    await auditService.logOrganization({
      organizationId,
      userId,
      action: "CREATE",
      category: "oauth",
      entityType: "OAuthApplication",
      entityId: app.id,
    });
    return { app, clientSecret };
  },

  async revokeApp(userId: string, organizationId: string, appId: string) {
    await requirePermission(userId, organizationId, PERMISSIONS.API_TOKEN_MANAGE);
    return prisma.oAuthApplication.update({
      where: { id: appId },
      data: { status: "REVOKED" },
    });
  },

  async exchangeToken(input: {
    clientId: string;
    clientSecret: string;
    userId: string;
    organizationId?: string;
    scopes?: string[];
  }) {
    const app = await prisma.oAuthApplication.findFirst({
      where: { clientId: input.clientId, status: "ACTIVE" },
    });
    if (!app || app.clientSecret !== hashApiKey(input.clientSecret)) {
      throw new Error("Invalid client credentials");
    }
    const accessToken = randomBytes(32).toString("hex");
    const refreshToken = randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 3600_000);

    await prisma.oAuthToken.create({
      data: {
        applicationId: app.id,
        userId: input.userId,
        organizationId: input.organizationId,
        accessToken,
        scopes: input.scopes ?? app.scopes,
        expiresAt,
      },
    });
    await prisma.oAuthRefreshToken.create({
      data: {
        applicationId: app.id,
        token: refreshToken,
        expiresAt: new Date(Date.now() + 30 * 86400_000),
      },
    });
    return { accessToken, refreshToken, expiresAt, tokenType: "Bearer" };
  },

  generatePkce() {
    return generatePkcePair();
  },
};

export const publicApiKeyService = {
  async list(userId: string, organizationId: string): Promise<PublicApiKeySummary[]> {
    await requirePermission(userId, organizationId, PERMISSIONS.API_TOKEN_MANAGE);
    const keys = await prisma.publicApiKey.findMany({
      where: { organizationId, revokedAt: null },
      orderBy: { createdAt: "desc" },
    });
    return keys.map((k) => ({
      id: k.id,
      name: k.name,
      prefix: k.prefix,
      keyType: k.keyType,
      scopes: k.scopes,
      lastUsedAt: k.lastUsedAt?.toISOString() ?? null,
      expiresAt: k.expiresAt?.toISOString() ?? null,
      revokedAt: k.revokedAt?.toISOString() ?? null,
      createdAt: k.createdAt.toISOString(),
    }));
  },

  async create(
    userId: string,
    organizationId: string,
    input: { name: string; scopes: string[]; keyType?: "PERSONAL" | "ORGANIZATION"; expiresAt?: Date },
  ) {
    await requirePermission(userId, organizationId, PERMISSIONS.API_TOKEN_MANAGE);
    const { raw, prefix, hash } = generateApiKey();
    const created = await prisma.publicApiKey.create({
      data: {
        organizationId,
        userId,
        name: input.name,
        keyType: input.keyType ?? "ORGANIZATION",
        keyHash: hash,
        prefix,
        scopes: input.scopes,
        expiresAt: input.expiresAt,
      },
    });
    return { rawKey: raw, key: created };
  },

  async revoke(userId: string, organizationId: string, keyId: string) {
    await requirePermission(userId, organizationId, PERMISSIONS.API_TOKEN_MANAGE);
    return prisma.publicApiKey.update({
      where: { id: keyId },
      data: { revokedAt: new Date() },
    });
  },

  async rotate(userId: string, organizationId: string, keyId: string) {
    await this.revoke(userId, organizationId, keyId);
    const existing = await prisma.publicApiKey.findUniqueOrThrow({ where: { id: keyId } });
    return this.create(userId, organizationId, {
      name: `${existing.name} (rotated)`,
      scopes: existing.scopes,
      keyType: existing.keyType,
    });
  },
};
