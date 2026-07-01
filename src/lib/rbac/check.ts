import "server-only";

import type { OrganizationRole } from "@prisma/client";

import { prisma } from "@/lib/db";
import {
  type PermissionCode,
  roleHasPermission,
  ROLE_PERMISSIONS,
} from "@/lib/rbac/permissions";

export class PermissionDeniedError extends Error {
  constructor(message = "Permission denied") {
    super(message);
    this.name = "PermissionDeniedError";
  }
}

export async function getOrganizationMembership(userId: string, organizationId: string) {
  return prisma.organizationMember.findFirst({
    where: { userId, organizationId, deletedAt: null, status: "ACTIVE" },
    include: { customRole: { include: { permissions: { include: { permission: true } } } } },
  });
}

export async function requireOrganizationMember(userId: string, organizationId: string) {
  const member = await getOrganizationMembership(userId, organizationId);
  if (!member) throw new PermissionDeniedError("Not a member of this organization");
  return member;
}

export async function requirePermission(
  userId: string,
  organizationId: string,
  permission: PermissionCode,
) {
  const member = await requireOrganizationMember(userId, organizationId);

  if (member.customRole) {
    const codes = member.customRole.permissions.map((rp) => rp.permission.code as PermissionCode);
    if (codes.includes(permission)) return member;
  }

  if (!roleHasPermission(member.role, permission)) {
    throw new PermissionDeniedError(`Missing permission: ${permission}`);
  }

  return member;
}

export async function getUserPermissions(
  userId: string,
  organizationId: string,
): Promise<PermissionCode[]> {
  const member = await getOrganizationMembership(userId, organizationId);
  if (!member) return [];

  if (member.customRole) {
    return member.customRole.permissions.map((rp) => rp.permission.code as PermissionCode);
  }

  return ROLE_PERMISSIONS[member.role] ?? [];
}

export async function canManageOrganization(userId: string, organizationId: string): Promise<boolean> {
  const member = await getOrganizationMembership(userId, organizationId);
  if (!member) return false;
  return member.role === "OWNER" || member.role === "ADMIN";
}

export function assertRoleHierarchy(actorRole: OrganizationRole, targetRole: OrganizationRole) {
  const hierarchy: OrganizationRole[] = ["OWNER", "ADMIN", "MANAGER", "MODERATOR", "MEMBER", "GUEST"];
  const actorIdx = hierarchy.indexOf(actorRole);
  const targetIdx = hierarchy.indexOf(targetRole);
  if (actorIdx < 0 || targetIdx < 0 || actorIdx >= targetIdx) {
    throw new PermissionDeniedError("Cannot modify member with equal or higher role");
  }
}
