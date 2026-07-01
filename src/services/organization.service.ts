import "server-only";

import { randomBytes } from "node:crypto";

import type { OrganizationRole } from "@prisma/client";

import { prisma } from "@/lib/db";
import { ALL_PERMISSIONS, PERMISSIONS } from "@/lib/rbac/permissions";
import { requirePermission, requireOrganizationMember } from "@/lib/rbac/check";
import { auditService } from "@/services/audit.service";
import type {
  InviteSummary,
  MemberSummary,
  OrganizationDetail,
  OrganizationSummary,
  PaginatedResult,
} from "@/types/enterprise.types";

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
}

async function seedOrganizationDefaults(organizationId: string) {
  await Promise.all([
    prisma.organizationSettings.create({
      data: { organizationId },
    }),
    prisma.organizationBranding.create({
      data: { organizationId },
    }),
    prisma.storageQuota.create({ data: { organizationId } }),
    prisma.meetingQuota.create({ data: { organizationId } }),
    prisma.recordingQuota.create({ data: { organizationId } }),
    prisma.aIQuota.create({ data: { organizationId } }),
    prisma.organizationBilling.create({ data: { organizationId } }),
    prisma.subscription.create({
      data: { organizationId, planName: "enterprise", status: "TRIALING" },
    }),
  ]);

  for (const perm of ALL_PERMISSIONS) {
    await prisma.permission.upsert({
      where: { organizationId_code: { organizationId, code: perm.code } },
      create: {
        organizationId,
        code: perm.code,
        name: perm.name,
        category: perm.category,
      },
      update: {},
    });
  }
}

export const organizationService = {
  async listForUser(userId: string): Promise<OrganizationSummary[]> {
    const memberships = await prisma.organizationMember.findMany({
      where: { userId, deletedAt: null, status: "ACTIVE" },
      include: {
        organization: {
          include: { _count: { select: { members: { where: { deletedAt: null, status: "ACTIVE" } } } } },
        },
      },
      orderBy: { joinedAt: "desc" },
    });

    const context = await prisma.userOrganizationContext.findUnique({ where: { userId } });
    const recentIds = (context?.recentOrganizationIds as string[] | null) ?? [];

    return memberships.map((m) => ({
      id: m.organization.id,
      name: m.organization.name,
      slug: m.organization.slug,
      logoUrl: m.organization.logoUrl,
      role: m.role,
      memberCount: m.organization._count.members,
      isFavorite: m.isFavorite,
      lastActiveAt: recentIds[0] === m.organizationId ? context?.updatedAt.toISOString() : null,
    }));
  },

  async getById(userId: string, organizationId: string): Promise<OrganizationDetail> {
    await requireOrganizationMember(userId, organizationId);
    const org = await prisma.organization.findFirstOrThrow({
      where: { id: organizationId, deletedAt: null },
      include: {
        settings: true,
        _count: {
          select: {
            members: { where: { deletedAt: null, status: "ACTIVE" } },
            workspaces: { where: { deletedAt: null } },
          },
        },
        members: { where: { userId, deletedAt: null } },
      },
    });

    return {
      id: org.id,
      name: org.name,
      slug: org.slug,
      logoUrl: org.logoUrl,
      role: org.members[0]?.role ?? "MEMBER",
      memberCount: org._count.members,
      isFavorite: org.members[0]?.isFavorite ?? false,
      workspaceCount: org._count.workspaces,
      settings: org.settings
        ? {
            defaultTimezone: org.settings.defaultTimezone,
            maxMembers: org.settings.maxMembers,
            maxWorkspaces: org.settings.maxWorkspaces,
          }
        : undefined,
    };
  },

  async create(userId: string, input: { name: string; slug?: string }) {
    const slug = input.slug ?? slugify(input.name);
    const org = await prisma.$transaction(async (tx) => {
      const created = await tx.organization.create({
        data: { name: input.name, slug },
      });
      await tx.organizationMember.create({
        data: { organizationId: created.id, userId, role: "OWNER" },
      });
      return created;
    });

    await seedOrganizationDefaults(org.id);
    await auditService.logOrganization({
      organizationId: org.id,
      userId,
      action: "CREATE",
      category: "organization",
      entityType: "Organization",
      entityId: org.id,
    });

    return org;
  },

  async switchOrganization(userId: string, organizationId: string, workspaceId?: string) {
    await requireOrganizationMember(userId, organizationId);
    const existing = await prisma.userOrganizationContext.findUnique({ where: { userId } });
    const recent = (existing?.recentOrganizationIds as string[] | null) ?? [];
    const updatedRecent = [organizationId, ...recent.filter((id) => id !== organizationId)].slice(0, 5);

    await prisma.userOrganizationContext.upsert({
      where: { userId },
      create: {
        userId,
        activeOrganizationId: organizationId,
        activeWorkspaceId: workspaceId ?? null,
        recentOrganizationIds: updatedRecent,
      },
      update: {
        activeOrganizationId: organizationId,
        activeWorkspaceId: workspaceId ?? null,
        recentOrganizationIds: updatedRecent,
      },
    });

    return { organizationId, workspaceId: workspaceId ?? null };
  },

  async listMembers(
    userId: string,
    organizationId: string,
    page = 1,
    pageSize = 20,
  ): Promise<PaginatedResult<MemberSummary>> {
    await requirePermission(userId, organizationId, PERMISSIONS.MEMBER_INVITE);
    const skip = (page - 1) * pageSize;
    const [items, total] = await Promise.all([
      prisma.organizationMember.findMany({
        where: { organizationId, deletedAt: null },
        skip,
        take: pageSize,
        include: {
          user: {
            include: { profile: true, wallets: { where: { isPrimary: true }, take: 1 } },
          },
        },
        orderBy: { joinedAt: "asc" },
      }),
      prisma.organizationMember.count({ where: { organizationId, deletedAt: null } }),
    ]);

    return {
      items: items.map((m) => ({
        id: m.id,
        userId: m.userId,
        displayName: m.user.profile?.displayName ?? null,
        walletAddress: m.user.wallets[0]?.address ?? "",
        role: m.role,
        status: m.status,
        joinedAt: m.joinedAt.toISOString(),
      })),
      total,
      page,
      pageSize,
      hasMore: skip + items.length < total,
    };
  },

  async updateMemberRole(
    actorId: string,
    organizationId: string,
    memberId: string,
    role: OrganizationRole,
  ) {
    await requirePermission(actorId, organizationId, PERMISSIONS.MEMBER_REMOVE);
    const member = await prisma.organizationMember.update({
      where: { id: memberId },
      data: { role },
    });
    await auditService.logOrganization({
      organizationId,
      userId: actorId,
      action: "PERMISSION_CHANGE",
      category: "member",
      entityType: "OrganizationMember",
      entityId: memberId,
      metadata: { role },
    });
    return member;
  },

  async suspendMember(actorId: string, organizationId: string, memberId: string) {
    await requirePermission(actorId, organizationId, PERMISSIONS.MEMBER_REMOVE);
    return prisma.organizationMember.update({
      where: { id: memberId },
      data: { status: "SUSPENDED", suspendedAt: new Date() },
    });
  },

  async removeMember(actorId: string, organizationId: string, memberId: string) {
    await requirePermission(actorId, organizationId, PERMISSIONS.MEMBER_REMOVE);
    return prisma.organizationMember.update({
      where: { id: memberId },
      data: { deletedAt: new Date(), status: "DEACTIVATED", deactivatedAt: new Date() },
    });
  },

  async createInvite(
    actorId: string,
    organizationId: string,
    input: { email: string; role?: OrganizationRole; workspaceId?: string },
  ): Promise<InviteSummary> {
    await requirePermission(actorId, organizationId, PERMISSIONS.MEMBER_INVITE);
    const token = randomBytes(32).toString("hex");
    const invite = await prisma.organizationInvite.create({
      data: {
        organizationId,
        email: input.email.toLowerCase(),
        role: input.role ?? "MEMBER",
        token,
        invitedById: actorId,
        workspaceId: input.workspaceId,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });
    return {
      id: invite.id,
      email: invite.email,
      role: invite.role,
      expiresAt: invite.expiresAt.toISOString(),
      createdAt: invite.createdAt.toISOString(),
    };
  },

  async listInvites(userId: string, organizationId: string): Promise<InviteSummary[]> {
    await requirePermission(userId, organizationId, PERMISSIONS.MEMBER_INVITE);
    const invites = await prisma.organizationInvite.findMany({
      where: { organizationId, acceptedAt: null, revokedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: "desc" },
    });
    return invites.map((i) => ({
      id: i.id,
      email: i.email,
      role: i.role,
      expiresAt: i.expiresAt.toISOString(),
      createdAt: i.createdAt.toISOString(),
    }));
  },

  async revokeInvite(userId: string, organizationId: string, inviteId: string) {
    await requirePermission(userId, organizationId, PERMISSIONS.MEMBER_INVITE);
    return prisma.organizationInvite.update({
      where: { id: inviteId },
      data: { revokedAt: new Date() },
    });
  },

  async toggleFavorite(userId: string, organizationId: string, isFavorite: boolean) {
    await requireOrganizationMember(userId, organizationId);
    return prisma.organizationMember.updateMany({
      where: { userId, organizationId },
      data: { isFavorite },
    });
  },
};
