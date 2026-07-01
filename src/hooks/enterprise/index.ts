"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  switchOrganizationAction,
  createOrganizationAction,
  inviteMemberAction,
} from "@/actions/enterprise.actions";
import { apiFetch } from "@/lib/api/client";
import { queryKeys } from "@/lib/react-query/query-keys";
import type {
  AnnouncementSummary,
  ApiTokenSummary,
  AuditLogEntry,
  BrandingConfig,
  DepartmentSummary,
  EnterpriseAnalytics,
  FeatureFlagSummary,
  MemberSummary,
  OrganizationSummary,
  PaginatedResult,
  ProjectSummary,
  QuotaSummary,
  TeamSummary,
  UserPermissions,
  WorkspaceSummary,
} from "@/types/enterprise.types";

function orgUrl(path: string, organizationId: string) {
  return `${path}?organizationId=${organizationId}`;
}

export function useOrganizations() {
  return useQuery({
    queryKey: queryKeys.enterprise.organizations(),
    queryFn: () => apiFetch<OrganizationSummary[]>("/api/organizations"),
    staleTime: 60_000,
  });
}

export function useOrganizationDetail(organizationId: string | null) {
  return useQuery({
    queryKey: queryKeys.enterprise.organization(organizationId ?? ""),
    queryFn: () => apiFetch(`/api/organizations/${organizationId}`),
    enabled: !!organizationId,
  });
}

export function useActiveOrganization() {
  const { data: orgs } = useOrganizations();
  const active = orgs?.[0] ?? null;
  return { organization: active, organizationId: active?.id ?? null };
}

export function useSwitchOrganization() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ organizationId, workspaceId }: { organizationId: string; workspaceId?: string }) =>
      switchOrganizationAction(organizationId, workspaceId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.enterprise.all });
    },
  });
}

export function useCreateOrganization() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { name: string; slug?: string }) => createOrganizationAction(input),
    onSuccess: () => void qc.invalidateQueries({ queryKey: queryKeys.enterprise.organizations() }),
  });
}

export function useWorkspaces(organizationId: string | null) {
  return useQuery({
    queryKey: queryKeys.enterprise.workspaces(organizationId ?? ""),
    queryFn: () => apiFetch<WorkspaceSummary[]>(orgUrl("/api/workspaces", organizationId!)),
    enabled: !!organizationId,
  });
}

export function useDepartments(organizationId: string | null) {
  return useQuery({
    queryKey: queryKeys.enterprise.departments(organizationId ?? ""),
    queryFn: () => apiFetch<DepartmentSummary[]>(orgUrl("/api/departments", organizationId!)),
    enabled: !!organizationId,
  });
}

export function useTeams(organizationId: string | null) {
  return useQuery({
    queryKey: queryKeys.enterprise.teams(organizationId ?? ""),
    queryFn: () => apiFetch<TeamSummary[]>(orgUrl("/api/teams", organizationId!)),
    enabled: !!organizationId,
  });
}

export function useProjects(organizationId: string | null) {
  return useQuery({
    queryKey: queryKeys.enterprise.projects(organizationId ?? ""),
    queryFn: () => apiFetch<ProjectSummary[]>(orgUrl("/api/projects", organizationId!)),
    enabled: !!organizationId,
  });
}

export function usePermissions(organizationId: string | null) {
  return useQuery({
    queryKey: queryKeys.enterprise.permissions(organizationId ?? ""),
    queryFn: () => apiFetch<UserPermissions>(orgUrl("/api/permissions", organizationId!)),
    enabled: !!organizationId,
  });
}

export function useQuotas(organizationId: string | null) {
  return useQuery({
    queryKey: queryKeys.enterprise.quotas(organizationId ?? ""),
    queryFn: () => apiFetch<QuotaSummary>(orgUrl("/api/quotas", organizationId!)),
    enabled: !!organizationId,
  });
}

export function useUsage(organizationId: string | null) {
  return useQuery({
    queryKey: queryKeys.enterprise.analytics(organizationId ?? ""),
    queryFn: () => apiFetch<EnterpriseAnalytics>(orgUrl("/api/usage", organizationId!)),
    enabled: !!organizationId,
  });
}

export function useBranding(organizationId: string | null) {
  return useQuery({
    queryKey: queryKeys.enterprise.branding(organizationId ?? ""),
    queryFn: () => apiFetch<BrandingConfig>(orgUrl("/api/branding", organizationId!)),
    enabled: !!organizationId,
  });
}

export function useAuditLogs(organizationId: string | null, page = 1) {
  return useQuery({
    queryKey: [...queryKeys.enterprise.auditLogs(organizationId ?? ""), page],
    queryFn: () =>
      apiFetch<PaginatedResult<AuditLogEntry>>(`${orgUrl("/api/audit-logs", organizationId!)}&page=${page}`),
    enabled: !!organizationId,
  });
}

export function useApiTokens(organizationId: string | null) {
  return useQuery({
    queryKey: queryKeys.enterprise.apiTokens(organizationId ?? ""),
    queryFn: () => apiFetch<ApiTokenSummary[]>(orgUrl("/api/api-tokens", organizationId!)),
    enabled: !!organizationId,
  });
}

export function useFeatureFlags(organizationId: string | null) {
  return useQuery({
    queryKey: queryKeys.enterprise.featureFlags(organizationId ?? ""),
    queryFn: () => apiFetch<FeatureFlagSummary[]>(orgUrl("/api/feature-flags", organizationId!)),
    enabled: !!organizationId,
  });
}

export function useAnnouncements(organizationId: string | null) {
  return useQuery({
    queryKey: queryKeys.enterprise.announcements(organizationId ?? ""),
    queryFn: () => apiFetch<AnnouncementSummary[]>(orgUrl("/api/announcements", organizationId!)),
    enabled: !!organizationId,
  });
}

export function useOrganizationMembers(organizationId: string | null, page = 1) {
  return useQuery({
    queryKey: [...queryKeys.enterprise.members(organizationId ?? ""), page],
    queryFn: () =>
      apiFetch<PaginatedResult<MemberSummary>>(`/api/organizations/${organizationId}/members?page=${page}`),
    enabled: !!organizationId,
  });
}

export function useInviteMember(organizationId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { email: string; role?: string }) => inviteMemberAction(organizationId, input),
    onSuccess: () => void qc.invalidateQueries({ queryKey: queryKeys.enterprise.members(organizationId) }),
  });
}

// Aliases per spec
export const useOrganization = useActiveOrganization;
export const useWorkspace = useWorkspaces;
export const useDepartment = useDepartments;
export const useTeam = useTeams;
export const useProject = useProjects;
export const useRoles = usePermissions;
