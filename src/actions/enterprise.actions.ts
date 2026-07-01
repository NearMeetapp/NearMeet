"use server";

import { revalidatePath } from "next/cache";

import { getServerSession } from "@/lib/auth/get-session";
import { setActiveOrganizationContext } from "@/lib/enterprise/context";
import { organizationService } from "@/services/organization.service";
import { workspaceService } from "@/services/workspace.service";
import { departmentService } from "@/services/department.service";
import { teamService } from "@/services/team.service";
import { projectService } from "@/services/project.service";
import { brandingService } from "@/services/branding.service";
import { announcementService, featureFlagsService } from "@/services/feature-flags.service";
import { apiTokenService } from "@/services/api-token.service";

async function requireUserId() {
  const session = await getServerSession();
  if (!session) throw new Error("Unauthorized");
  return session.userId;
}

export async function switchOrganizationAction(organizationId: string, workspaceId?: string) {
  const userId = await requireUserId();
  const result = await organizationService.switchOrganization(userId, organizationId, workspaceId);
  await setActiveOrganizationContext(organizationId, workspaceId);
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/admin");
  return { success: true, ...result };
}

export async function createOrganizationAction(input: { name: string; slug?: string }) {
  const userId = await requireUserId();
  const org = await organizationService.create(userId, input);
  await setActiveOrganizationContext(org.id);
  revalidatePath("/dashboard");
  return { success: true, organization: org };
}

export async function createWorkspaceAction(
  organizationId: string,
  input: { name: string; slug?: string; description?: string; departmentId?: string },
) {
  const userId = await requireUserId();
  const ws = await workspaceService.create(userId, organizationId, input);
  revalidatePath("/dashboard/workspace");
  revalidatePath("/dashboard/admin");
  return { success: true, workspace: ws };
}

export async function inviteMemberAction(
  organizationId: string,
  input: { email: string; role?: string; workspaceId?: string },
) {
  const userId = await requireUserId();
  const invite = await organizationService.createInvite(userId, organizationId, {
    email: input.email,
    role: input.role as "MEMBER" | undefined,
    workspaceId: input.workspaceId,
  });
  revalidatePath("/dashboard/admin/members");
  return { success: true, invite };
}

export async function revokeInviteAction(organizationId: string, inviteId: string) {
  const userId = await requireUserId();
  await organizationService.revokeInvite(userId, organizationId, inviteId);
  revalidatePath("/dashboard/admin/members");
  return { success: true };
}

export async function updateMemberRoleAction(organizationId: string, memberId: string, role: string) {
  const userId = await requireUserId();
  await organizationService.updateMemberRole(userId, organizationId, memberId, role as "MEMBER");
  revalidatePath("/dashboard/admin/members");
  return { success: true };
}

export async function suspendMemberAction(organizationId: string, memberId: string) {
  const userId = await requireUserId();
  await organizationService.suspendMember(userId, organizationId, memberId);
  revalidatePath("/dashboard/admin/members");
  return { success: true };
}

export async function removeMemberAction(organizationId: string, memberId: string) {
  const userId = await requireUserId();
  await organizationService.removeMember(userId, organizationId, memberId);
  revalidatePath("/dashboard/admin/members");
  return { success: true };
}

export async function createDepartmentAction(
  organizationId: string,
  input: { name: string; slug?: string; description?: string; parentId?: string },
) {
  const userId = await requireUserId();
  const dept = await departmentService.create(userId, organizationId, input);
  revalidatePath("/dashboard/admin/departments");
  return { success: true, department: dept };
}

export async function createTeamAction(
  organizationId: string,
  input: { name: string; slug?: string; description?: string; visibility?: "PUBLIC" | "PRIVATE" },
) {
  const userId = await requireUserId();
  const team = await teamService.create(userId, organizationId, input);
  revalidatePath("/dashboard/admin/teams");
  return { success: true, team };
}

export async function createProjectAction(
  organizationId: string,
  input: { name: string; slug?: string; description?: string; workspaceId?: string },
) {
  const userId = await requireUserId();
  const project = await projectService.create(userId, organizationId, input);
  revalidatePath("/dashboard/admin/projects");
  return { success: true, project };
}

export async function updateBrandingAction(
  organizationId: string,
  input: { logoUrl?: string; primaryColor?: string; accentColor?: string; whiteLabel?: boolean },
) {
  const userId = await requireUserId();
  await brandingService.update(userId, organizationId, input);
  revalidatePath("/dashboard/admin/branding");
  return { success: true };
}

export async function createAnnouncementAction(
  organizationId: string,
  input: { title: string; body: string; isPinned?: boolean },
) {
  const userId = await requireUserId();
  await announcementService.create(userId, organizationId, input);
  revalidatePath("/dashboard/admin");
  return { success: true };
}

export async function upsertFeatureFlagAction(
  organizationId: string,
  input: { key: string; enabled: boolean; description?: string },
) {
  const userId = await requireUserId();
  await featureFlagsService.upsert(userId, organizationId, input);
  revalidatePath("/dashboard/admin/feature-flags");
  return { success: true };
}

export async function createApiTokenAction(
  organizationId: string,
  input: { name: string; scopes: string[] },
) {
  const userId = await requireUserId();
  const result = await apiTokenService.create(userId, organizationId, input);
  revalidatePath("/dashboard/admin/api-tokens");
  return { success: true, ...result };
}

export async function revokeApiTokenAction(organizationId: string, tokenId: string) {
  const userId = await requireUserId();
  await apiTokenService.revoke(userId, organizationId, tokenId);
  revalidatePath("/dashboard/admin/api-tokens");
  return { success: true };
}

export async function toggleOrganizationFavoriteAction(organizationId: string, isFavorite: boolean) {
  const userId = await requireUserId();
  await organizationService.toggleFavorite(userId, organizationId, isFavorite);
  revalidatePath("/dashboard");
  return { success: true };
}
