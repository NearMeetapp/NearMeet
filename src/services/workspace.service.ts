import "server-only";

import { prisma } from "@/lib/db";
import { PERMISSIONS } from "@/lib/rbac/permissions";
import { requirePermission, requireOrganizationMember } from "@/lib/rbac/check";
import type { WorkspaceSummary, PaginatedResult } from "@/types/enterprise.types";
import type { WorkspaceInfo } from "@/types/dashboard.types";

function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48);
}

export const workspaceService = {
  async listForUser(userId: string, organizationId?: string): Promise<WorkspaceSummary[]> {
    const memberships = await prisma.workspaceMember.findMany({
      where: {
        userId,
        deletedAt: null,
        ...(organizationId ? { workspace: { organizationId, deletedAt: null } } : {}),
      },
      include: {
        workspace: {
          include: { _count: { select: { members: { where: { deletedAt: null } } } } },
        },
      },
    });

    return memberships.map((m) => ({
      id: m.workspace.id,
      organizationId: m.workspace.organizationId,
      name: m.workspace.name,
      slug: m.workspace.slug,
      description: m.workspace.description,
      role: m.role,
      memberCount: m.workspace._count.members,
      departmentId: m.workspace.departmentId,
    }));
  },

  async getUserWorkspace(userId: string, workspaceId?: string): Promise<WorkspaceInfo | null> {
    const context = await prisma.userOrganizationContext.findUnique({ where: { userId } });
    const targetId = workspaceId ?? context?.activeWorkspaceId;

    const membership = await prisma.workspaceMember.findFirst({
      where: {
        userId,
        deletedAt: null,
        ...(targetId ? { workspaceId: targetId } : {}),
      },
      include: {
        workspace: {
          include: {
            members: {
              where: { deletedAt: null },
              include: {
                user: {
                  include: { profile: true, wallets: { where: { isPrimary: true } } },
                },
              },
            },
            organization: { include: { invites: { where: { acceptedAt: null, revokedAt: null } } } },
          },
        },
      },
      orderBy: { joinedAt: "asc" },
    });

    if (!membership) {
      const orgMember = await prisma.organizationMember.findFirst({
        where: { userId, deletedAt: null, status: "ACTIVE" },
        include: { organization: { include: { workspaces: { where: { deletedAt: null }, take: 1 } } } },
      });
      if (!orgMember?.organization.workspaces[0]) return null;
      return this.getUserWorkspace(userId, orgMember.organization.workspaces[0].id);
    }

    const ws = membership.workspace;
    const pendingInvites = ws.organization.invites.length;

    return {
      id: ws.id,
      name: ws.name,
      slug: ws.slug,
      role: membership.role,
      memberCount: ws.members.length,
      pendingInvites,
      storageUsedGb: 0,
      storageLimitGb: 10,
      members: ws.members.map((m) => ({
        id: m.userId,
        displayName: m.user.profile?.displayName ?? null,
        walletAddress: m.user.wallets[0]?.address ?? "",
        role: m.role,
        joinedAt: m.joinedAt.toISOString(),
      })),
    };
  },

  async create(
    userId: string,
    organizationId: string,
    input: { name: string; slug?: string; description?: string; departmentId?: string },
  ) {
    await requirePermission(userId, organizationId, PERMISSIONS.WORKSPACE_MANAGE);
    const slug = input.slug ?? slugify(input.name);
    const ws = await prisma.$transaction(async (tx) => {
      const created = await tx.workspace.create({
        data: {
          organizationId,
          name: input.name,
          slug,
          description: input.description,
          departmentId: input.departmentId,
        },
      });
      await tx.workspaceMember.create({
        data: { workspaceId: created.id, userId, role: "OWNER" },
      });
      return created;
    });
    return ws;
  },

  async listPaginated(
    userId: string,
    organizationId: string,
    page = 1,
    pageSize = 20,
  ): Promise<PaginatedResult<WorkspaceSummary>> {
    await requireOrganizationMember(userId, organizationId);
    const skip = (page - 1) * pageSize;
    const where = { organizationId, deletedAt: null };
    const [workspaces, total] = await Promise.all([
      prisma.workspace.findMany({
        where,
        skip,
        take: pageSize,
        include: { _count: { select: { members: { where: { deletedAt: null } } } } },
        orderBy: { name: "asc" },
      }),
      prisma.workspace.count({ where }),
    ]);

    const userMemberships = await prisma.workspaceMember.findMany({
      where: { userId, workspaceId: { in: workspaces.map((w) => w.id) }, deletedAt: null },
    });
    const roleMap = new Map(userMemberships.map((m) => [m.workspaceId, m.role]));

    return {
      items: workspaces.map((w) => ({
        id: w.id,
        organizationId: w.organizationId,
        name: w.name,
        slug: w.slug,
        description: w.description,
        role: roleMap.get(w.id) ?? "GUEST",
        memberCount: w._count.members,
        departmentId: w.departmentId,
      })),
      total,
      page,
      pageSize,
      hasMore: skip + workspaces.length < total,
    };
  },
};
