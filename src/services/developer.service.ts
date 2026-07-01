import "server-only";

import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/rbac/check";
import { PERMISSIONS } from "@/lib/rbac/permissions";
import type { DeveloperAppSummary } from "@/types/platform.types";

export const developerService = {
  async getProfile(userId: string, organizationId: string) {
    await requirePermission(userId, organizationId, PERMISSIONS.API_TOKEN_MANAGE);
    let profile = await prisma.developerOrganization.findUnique({ where: { organizationId } });
    if (!profile) {
      const org = await prisma.organization.findUniqueOrThrow({ where: { id: organizationId } });
      profile = await prisma.developerOrganization.create({
        data: { organizationId, displayName: org.name },
      });
    }
    return profile;
  },

  async listApplications(userId: string, organizationId: string): Promise<DeveloperAppSummary[]> {
    await requirePermission(userId, organizationId, PERMISSIONS.API_TOKEN_MANAGE);
    const apps = await prisma.developerApplication.findMany({
      where: { organizationId },
      orderBy: { createdAt: "desc" },
    });
    return apps.map((a) => ({
      id: a.id,
      name: a.name,
      slug: a.slug,
      status: a.status,
      description: a.description ?? undefined,
      createdAt: a.createdAt.toISOString(),
    }));
  },

  async createApplication(
    userId: string,
    organizationId: string,
    input: { name: string; slug?: string; description?: string },
  ) {
    await requirePermission(userId, organizationId, PERMISSIONS.API_TOKEN_MANAGE);
    const slug =
      input.slug ??
      input.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    return prisma.developerApplication.create({
      data: {
        organizationId,
        ownerId: userId,
        name: input.name,
        slug,
        description: input.description,
      },
    });
  },

  async getUsage(userId: string, organizationId: string, days = 30) {
    await requirePermission(userId, organizationId, PERMISSIONS.ANALYTICS_VIEW);
    const since = new Date();
    since.setDate(since.getDate() - days);
    return prisma.developerUsage.findMany({
      where: { organizationId, date: { gte: since } },
      orderBy: { date: "asc" },
    });
  },
};
