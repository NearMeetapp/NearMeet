import "server-only";

import type { AuditAction } from "@prisma/client";

import { prisma } from "@/lib/db";

export const auditService = {
  async logOrganization(input: {
    organizationId: string;
    userId?: string;
    action: AuditAction;
    category: string;
    entityType: string;
    entityId: string;
    metadata?: Record<string, unknown>;
    ipAddress?: string;
  }) {
    return prisma.organizationAuditLog.create({
      data: {
        organizationId: input.organizationId,
        userId: input.userId,
        action: input.action,
        category: input.category,
        entityType: input.entityType,
        entityId: input.entityId,
        metadata: input.metadata ?? undefined,
        ipAddress: input.ipAddress,
      },
    });
  },

  async list(
    organizationId: string,
    page = 1,
    pageSize = 50,
    category?: string,
  ) {
    const skip = (page - 1) * pageSize;
    const where = {
      organizationId,
      ...(category ? { category } : {}),
    };
    const [items, total] = await Promise.all([
      prisma.organizationAuditLog.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: "desc" },
      }),
      prisma.organizationAuditLog.count({ where }),
    ]);

    return {
      items: items.map((l) => ({
        id: l.id,
        action: l.action,
        category: l.category,
        entityType: l.entityType,
        entityId: l.entityId,
        userId: l.userId,
        metadata: l.metadata as Record<string, unknown> | null,
        createdAt: l.createdAt.toISOString(),
      })),
      total,
      page,
      pageSize,
      hasMore: skip + items.length < total,
    };
  },
};
