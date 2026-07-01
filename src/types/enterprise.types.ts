import type { OrganizationRole, MemberStatus, TeamVisibility, AnnouncementScope } from "@prisma/client";

import type { PermissionCode } from "@/lib/rbac/permissions";

export interface OrganizationSummary {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  role: OrganizationRole;
  memberCount: number;
  isFavorite: boolean;
  lastActiveAt?: string | null;
}

export interface OrganizationDetail extends OrganizationSummary {
  workspaceCount: number;
  settings?: {
    defaultTimezone: string;
    maxMembers: number;
    maxWorkspaces: number;
  };
}

export interface WorkspaceSummary {
  id: string;
  organizationId: string;
  name: string;
  slug: string;
  description: string | null;
  role: string;
  memberCount: number;
  departmentId: string | null;
}

export interface MemberSummary {
  id: string;
  userId: string;
  displayName: string | null;
  walletAddress: string;
  role: OrganizationRole;
  status: MemberStatus;
  joinedAt: string;
}

export interface DepartmentSummary {
  id: string;
  organizationId: string;
  name: string;
  slug: string;
  description: string | null;
  parentId: string | null;
  managerId: string | null;
  memberCount: number;
  isArchived: boolean;
}

export interface TeamSummary {
  id: string;
  organizationId: string;
  name: string;
  slug: string;
  visibility: TeamVisibility;
  memberCount: number;
  isArchived: boolean;
}

export interface ProjectSummary {
  id: string;
  organizationId: string;
  name: string;
  slug: string;
  description: string | null;
  memberCount: number;
  isArchived: boolean;
}

export interface InviteSummary {
  id: string;
  email: string;
  role: OrganizationRole;
  expiresAt: string;
  createdAt: string;
}

export interface BrandingConfig {
  logoUrl: string | null;
  faviconUrl: string | null;
  primaryColor: string;
  accentColor: string;
  emailHeaderUrl: string | null;
  whiteLabel: boolean;
}

export interface QuotaSummary {
  meetings: { maxConcurrent: number; maxParticipants: number };
  storage: { limitGb: number; usedGb: number };
  ai: { maxRequests: number; usedRequests: number; maxTokens: number; usedTokens: number };
  members: { limit: number; used: number };
}

export interface AuditLogEntry {
  id: string;
  action: string;
  category: string;
  entityType: string;
  entityId: string;
  userId: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export interface ApiTokenSummary {
  id: string;
  name: string;
  prefix: string;
  scopes: string[];
  lastUsedAt: string | null;
  expiresAt: string | null;
  revokedAt: string | null;
  createdAt: string;
}

export interface FeatureFlagSummary {
  id: string;
  key: string;
  enabled: boolean;
  description: string | null;
  workspaceId: string | null;
  teamId: string | null;
}

export interface AnnouncementSummary {
  id: string;
  title: string;
  body: string;
  scope: AnnouncementScope;
  isPinned: boolean;
  expiresAt: string | null;
  createdAt: string;
}

export interface EnterpriseAnalytics {
  meetingsCount: number;
  participantsTotal: number;
  minutesTotal: number;
  aiTokensUsed: number;
  emailsSent: number;
  storageGb: number;
  memberCount: number;
  upcomingMeetings: number;
  healthScore: number;
}

export interface UserPermissions {
  organizationId: string;
  role: OrganizationRole;
  permissions: PermissionCode[];
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}
