import "server-only";

import { prisma } from "@/lib/db";
import { ALL_PERMISSIONS } from "@/lib/rbac/permissions";
import { getUserPermissions, requirePermission } from "@/lib/rbac/check";
import { PERMISSIONS } from "@/lib/rbac/permissions";
import type { UserPermissions } from "@/types/enterprise.types";

export const roleService = {
  async list(organizationId: string) {
    return prisma.enterpriseRole.findMany({
      where: { organizationId },
      include: { permissions: { include: { permission: true } } },
      orderBy: { name: "asc" },
    });
  },

  async create(
    userId: string,
    organizationId: string,
    input: { name: string; slug: string; description?: string; permissionCodes: string[] },
  ) {
    await requirePermission(userId, organizationId, PERMISSIONS.ORGANIZATION_MANAGE);
    const perms = await prisma.permission.findMany({
      where: { organizationId, code: { in: input.permissionCodes } },
    });
    return prisma.enterpriseRole.create({
      data: {
        organizationId,
        name: input.name,
        slug: input.slug,
        description: input.description,
        permissions: {
          create: perms.map((p) => ({ permissionId: p.id })),
        },
      },
      include: { permissions: { include: { permission: true } } },
    });
  },
};

export const permissionService = {
  async list(organizationId: string) {
    const existing = await prisma.permission.findMany({ where: { organizationId } });
    if (existing.length === 0) {
      await prisma.permission.createMany({
        data: ALL_PERMISSIONS.map((p) => ({
          organizationId,
          code: p.code,
          name: p.name,
          category: p.category,
        })),
        skipDuplicates: true,
      });
      return prisma.permission.findMany({ where: { organizationId }, orderBy: { category: "asc" } });
    }
    return existing;
  },

  async getUserPermissions(userId: string, organizationId: string): Promise<UserPermissions> {
    const member = await prisma.organizationMember.findFirstOrThrow({
      where: { userId, organizationId, deletedAt: null, status: "ACTIVE" },
    });
    const permissions = await getUserPermissions(userId, organizationId);
    return { organizationId, role: member.role, permissions };
  },
};
