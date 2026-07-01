import "server-only";

import type { TeamVisibility } from "@prisma/client";

import { prisma } from "@/lib/db";
import { PERMISSIONS } from "@/lib/rbac/permissions";
import { requirePermission } from "@/lib/rbac/check";
import type { TeamSummary, PaginatedResult } from "@/types/enterprise.types";

function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48);
}

export const teamService = {
  async list(userId: string, organizationId: string): Promise<TeamSummary[]> {
    await requirePermission(userId, organizationId, PERMISSIONS.TEAM_MANAGE);
    const teams = await prisma.team.findMany({
      where: { organizationId, deletedAt: null },
      include: { _count: { select: { members: { where: { deletedAt: null } } } } },
      orderBy: { name: "asc" },
    });
    return teams.map((t) => ({
      id: t.id,
      organizationId: t.organizationId,
      name: t.name,
      slug: t.slug,
      visibility: t.visibility,
      memberCount: t._count.members,
      isArchived: t.isArchived,
    }));
  },

  async create(
    userId: string,
    organizationId: string,
    input: {
      name: string;
      slug?: string;
      description?: string;
      visibility?: TeamVisibility;
      workspaceId?: string;
      departmentId?: string;
    },
  ) {
    await requirePermission(userId, organizationId, PERMISSIONS.TEAM_MANAGE);
    const team = await prisma.$transaction(async (tx) => {
      const created = await tx.team.create({
        data: {
          organizationId,
          name: input.name,
          slug: input.slug ?? slugify(input.name),
          description: input.description,
          visibility: input.visibility ?? "PRIVATE",
          workspaceId: input.workspaceId,
          departmentId: input.departmentId,
        },
      });
      await tx.teamMember.create({ data: { teamId: created.id, userId, role: "OWNER" } });
      return created;
    });
    return team;
  },

  async archive(userId: string, organizationId: string, teamId: string) {
    await requirePermission(userId, organizationId, PERMISSIONS.TEAM_MANAGE);
    return prisma.team.update({ where: { id: teamId }, data: { isArchived: true } });
  },

  async addMember(userId: string, organizationId: string, teamId: string, memberUserId: string) {
    await requirePermission(userId, organizationId, PERMISSIONS.TEAM_MANAGE);
    return prisma.teamMember.create({ data: { teamId, userId: memberUserId } });
  },

  async listPaginated(userId: string, organizationId: string, page = 1, pageSize = 20): Promise<PaginatedResult<TeamSummary>> {
    const items = await this.list(userId, organizationId);
    const skip = (page - 1) * pageSize;
    return { items: items.slice(skip, skip + pageSize), total: items.length, page, pageSize, hasMore: skip + pageSize < items.length };
  },
};
