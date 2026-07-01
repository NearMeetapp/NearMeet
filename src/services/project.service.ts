import "server-only";

import { prisma } from "@/lib/db";
import { PERMISSIONS } from "@/lib/rbac/permissions";
import { requirePermission } from "@/lib/rbac/check";
import type { ProjectSummary, PaginatedResult } from "@/types/enterprise.types";

function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48);
}

export const projectService = {
  async list(userId: string, organizationId: string): Promise<ProjectSummary[]> {
    await requirePermission(userId, organizationId, PERMISSIONS.PROJECT_MANAGE);
    const projects = await prisma.project.findMany({
      where: { organizationId, deletedAt: null },
      include: { _count: { select: { members: { where: { deletedAt: null } } } } },
      orderBy: { name: "asc" },
    });
    return projects.map((p) => ({
      id: p.id,
      organizationId: p.organizationId,
      name: p.name,
      slug: p.slug,
      description: p.description,
      memberCount: p._count.members,
      isArchived: p.isArchived,
    }));
  },

  async create(
    userId: string,
    organizationId: string,
    input: { name: string; slug?: string; description?: string; workspaceId?: string },
  ) {
    await requirePermission(userId, organizationId, PERMISSIONS.PROJECT_MANAGE);
    const project = await prisma.$transaction(async (tx) => {
      const created = await tx.project.create({
        data: {
          organizationId,
          name: input.name,
          slug: input.slug ?? slugify(input.name),
          description: input.description,
          workspaceId: input.workspaceId,
        },
      });
      await tx.projectMember.create({ data: { projectId: created.id, userId, role: "OWNER" } });
      return created;
    });
    return project;
  },

  async archive(userId: string, organizationId: string, projectId: string) {
    await requirePermission(userId, organizationId, PERMISSIONS.PROJECT_MANAGE);
    return prisma.project.update({ where: { id: projectId }, data: { isArchived: true } });
  },

  async addMember(userId: string, organizationId: string, projectId: string, memberUserId: string) {
    await requirePermission(userId, organizationId, PERMISSIONS.PROJECT_MANAGE);
    return prisma.projectMember.create({ data: { projectId, userId: memberUserId } });
  },

  async listPaginated(userId: string, organizationId: string, page = 1, pageSize = 20): Promise<PaginatedResult<ProjectSummary>> {
    const items = await this.list(userId, organizationId);
    const skip = (page - 1) * pageSize;
    return { items: items.slice(skip, skip + pageSize), total: items.length, page, pageSize, hasMore: skip + pageSize < items.length };
  },
};
