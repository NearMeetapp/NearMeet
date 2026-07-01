import "server-only";

import { prisma } from "@/lib/db";
import { PERMISSIONS } from "@/lib/rbac/permissions";
import { requirePermission } from "@/lib/rbac/check";
import type { DepartmentSummary, PaginatedResult } from "@/types/enterprise.types";

function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48);
}

export const departmentService = {
  async list(userId: string, organizationId: string): Promise<DepartmentSummary[]> {
    await requirePermission(userId, organizationId, PERMISSIONS.DEPARTMENT_MANAGE);
    const departments = await prisma.department.findMany({
      where: { organizationId, deletedAt: null },
      include: { _count: { select: { members: { where: { deletedAt: null } } } } },
      orderBy: { name: "asc" },
    });
    return departments.map((d) => ({
      id: d.id,
      organizationId: d.organizationId,
      name: d.name,
      slug: d.slug,
      description: d.description,
      parentId: d.parentId,
      managerId: d.managerId,
      memberCount: d._count.members,
      isArchived: d.isArchived,
    }));
  },

  async create(
    userId: string,
    organizationId: string,
    input: { name: string; slug?: string; description?: string; parentId?: string; managerId?: string },
  ) {
    await requirePermission(userId, organizationId, PERMISSIONS.DEPARTMENT_MANAGE);
    return prisma.department.create({
      data: {
        organizationId,
        name: input.name,
        slug: input.slug ?? slugify(input.name),
        description: input.description,
        parentId: input.parentId,
        managerId: input.managerId,
      },
    });
  },

  async update(userId: string, organizationId: string, departmentId: string, input: Partial<{ name: string; description: string; managerId: string }>) {
    await requirePermission(userId, organizationId, PERMISSIONS.DEPARTMENT_MANAGE);
    return prisma.department.update({ where: { id: departmentId }, data: input });
  },

  async archive(userId: string, organizationId: string, departmentId: string) {
    await requirePermission(userId, organizationId, PERMISSIONS.DEPARTMENT_MANAGE);
    return prisma.department.update({ where: { id: departmentId }, data: { isArchived: true } });
  },

  async restore(userId: string, organizationId: string, departmentId: string) {
    await requirePermission(userId, organizationId, PERMISSIONS.DEPARTMENT_MANAGE);
    return prisma.department.update({ where: { id: departmentId }, data: { isArchived: false } });
  },

  async addMember(userId: string, organizationId: string, departmentId: string, memberUserId: string) {
    await requirePermission(userId, organizationId, PERMISSIONS.DEPARTMENT_MANAGE);
    return prisma.departmentMember.create({
      data: { departmentId, userId: memberUserId },
    });
  },

  async listPaginated(userId: string, organizationId: string, page = 1, pageSize = 20): Promise<PaginatedResult<DepartmentSummary>> {
    const items = await this.list(userId, organizationId);
    const skip = (page - 1) * pageSize;
    return {
      items: items.slice(skip, skip + pageSize),
      total: items.length,
      page,
      pageSize,
      hasMore: skip + pageSize < items.length,
    };
  },
};
