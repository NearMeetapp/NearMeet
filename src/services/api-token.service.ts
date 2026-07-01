import "server-only";

import { createHash, randomBytes } from "node:crypto";

import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/rbac/check";
import { PERMISSIONS } from "@/lib/rbac/permissions";
import { auditService } from "@/services/audit.service";
import type { ApiTokenSummary } from "@/types/enterprise.types";

function hashKey(key: string): string {
  return createHash("sha256").update(key).digest("hex");
}

export const apiTokenService = {
  async list(userId: string, organizationId: string): Promise<ApiTokenSummary[]> {
    await requirePermission(userId, organizationId, PERMISSIONS.API_TOKEN_MANAGE);
    const tokens = await prisma.apiKey.findMany({
      where: { organizationId, deletedAt: null },
      orderBy: { createdAt: "desc" },
    });
    return tokens.map((t) => ({
      id: t.id,
      name: t.name,
      prefix: t.prefix,
      scopes: t.scopes,
      lastUsedAt: t.lastUsedAt?.toISOString() ?? null,
      expiresAt: t.expiresAt?.toISOString() ?? null,
      revokedAt: t.revokedAt?.toISOString() ?? null,
      createdAt: t.createdAt.toISOString(),
    }));
  },

  async create(
    userId: string,
    organizationId: string,
    input: { name: string; scopes: string[]; expiresAt?: Date },
  ): Promise<{ token: ApiTokenSummary; rawKey: string }> {
    await requirePermission(userId, organizationId, PERMISSIONS.API_TOKEN_MANAGE);
    const rawKey = `nm_${randomBytes(32).toString("hex")}`;
    const prefix = rawKey.slice(0, 12);
    const created = await prisma.apiKey.create({
      data: {
        userId,
        organizationId,
        name: input.name,
        keyHash: hashKey(rawKey),
        prefix,
        scopes: input.scopes,
        expiresAt: input.expiresAt,
      },
    });
    await auditService.logOrganization({
      organizationId,
      userId,
      action: "CREATE",
      category: "api_token",
      entityType: "ApiKey",
      entityId: created.id,
    });
    return {
      rawKey,
      token: {
        id: created.id,
        name: created.name,
        prefix: created.prefix,
        scopes: created.scopes,
        lastUsedAt: null,
        expiresAt: created.expiresAt?.toISOString() ?? null,
        revokedAt: null,
        createdAt: created.createdAt.toISOString(),
      },
    };
  },

  async revoke(userId: string, organizationId: string, tokenId: string) {
    await requirePermission(userId, organizationId, PERMISSIONS.API_TOKEN_MANAGE);
    return prisma.apiKey.update({
      where: { id: tokenId },
      data: { revokedAt: new Date() },
    });
  },

  async rotate(userId: string, organizationId: string, tokenId: string) {
    await this.revoke(userId, organizationId, tokenId);
    const existing = await prisma.apiKey.findUniqueOrThrow({ where: { id: tokenId } });
    return this.create(userId, organizationId, {
      name: `${existing.name} (rotated)`,
      scopes: existing.scopes,
      expiresAt: existing.expiresAt ?? undefined,
    });
  },
};

export const webhookService = {
  async list(userId: string, organizationId: string) {
    await requirePermission(userId, organizationId, PERMISSIONS.WEBHOOK_MANAGE);
    return prisma.organizationWebhook.findMany({
      where: { organizationId },
      orderBy: { createdAt: "desc" },
    });
  },

  async create(
    userId: string,
    organizationId: string,
    input: { url: string; events: string[] },
  ) {
    await requirePermission(userId, organizationId, PERMISSIONS.WEBHOOK_MANAGE);
    const secret = randomBytes(32).toString("hex");
    return prisma.organizationWebhook.create({
      data: { organizationId, url: input.url, events: input.events, secret },
    });
  },
};
