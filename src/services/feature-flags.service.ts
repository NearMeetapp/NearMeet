import "server-only";

import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/rbac/check";
import { PERMISSIONS } from "@/lib/rbac/permissions";
import type { FeatureFlagSummary, AnnouncementSummary } from "@/types/enterprise.types";
import type { AnnouncementScope } from "@prisma/client";

export const featureFlagsService = {
  async list(userId: string, organizationId: string): Promise<FeatureFlagSummary[]> {
    await requirePermission(userId, organizationId, PERMISSIONS.FEATURE_FLAG_MANAGE);
    const flags = await prisma.featureFlag.findMany({ where: { organizationId }, orderBy: { key: "asc" } });
    return flags.map((f) => ({
      id: f.id,
      key: f.key,
      enabled: f.enabled,
      description: f.description,
      workspaceId: f.workspaceId,
      teamId: f.teamId,
    }));
  },

  async upsert(
    userId: string,
    organizationId: string,
    input: { key: string; enabled: boolean; description?: string; workspaceId?: string; teamId?: string },
  ) {
    await requirePermission(userId, organizationId, PERMISSIONS.FEATURE_FLAG_MANAGE);
    const existing = await prisma.featureFlag.findFirst({
      where: {
        organizationId,
        key: input.key,
        workspaceId: input.workspaceId ?? null,
        teamId: input.teamId ?? null,
      },
    });
    if (existing) {
      return prisma.featureFlag.update({
        where: { id: existing.id },
        data: { enabled: input.enabled, description: input.description },
      });
    }
    return prisma.featureFlag.create({
      data: {
        organizationId,
        key: input.key,
        enabled: input.enabled,
        description: input.description,
        workspaceId: input.workspaceId ?? null,
        teamId: input.teamId ?? null,
      },
    });
  },

  async isPlanFeatureEnabled(organizationId: string, featureKey: string): Promise<boolean> {
    const { subscriptionService } = await import("@/services/subscription.service");
    return subscriptionService.isFeatureEnabled(organizationId, featureKey);
  },
};

export const announcementService = {
  async list(userId: string, organizationId: string): Promise<AnnouncementSummary[]> {
    await requirePermission(userId, organizationId, PERMISSIONS.ANALYTICS_VIEW);
    const now = new Date();
    const items = await prisma.announcement.findMany({
      where: {
        organizationId,
        OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
      },
      orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
    });
    return items.map((a) => ({
      id: a.id,
      title: a.title,
      body: a.body,
      scope: a.scope,
      isPinned: a.isPinned,
      expiresAt: a.expiresAt?.toISOString() ?? null,
      createdAt: a.createdAt.toISOString(),
    }));
  },

  async create(
    userId: string,
    organizationId: string,
    input: {
      title: string;
      body: string;
      scope?: AnnouncementScope;
      isPinned?: boolean;
      expiresAt?: Date;
      workspaceId?: string;
      departmentId?: string;
      teamId?: string;
    },
  ) {
    await requirePermission(userId, organizationId, PERMISSIONS.ORGANIZATION_MANAGE);
    return prisma.announcement.create({
      data: {
        organizationId,
        title: input.title,
        body: input.body,
        scope: input.scope ?? "ORGANIZATION",
        isPinned: input.isPinned ?? false,
        expiresAt: input.expiresAt,
        workspaceId: input.workspaceId,
        departmentId: input.departmentId,
        teamId: input.teamId,
      },
    });
  },
};
