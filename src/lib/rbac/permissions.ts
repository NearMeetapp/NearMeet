/** Enterprise permission codes */
export const PERMISSIONS = {
  MEETING_CREATE: "meeting.create",
  MEETING_DELETE: "meeting.delete",
  MEETING_RECORD: "meeting.record",
  WORKSPACE_MANAGE: "workspace.manage",
  ORGANIZATION_MANAGE: "organization.manage",
  BILLING_MANAGE: "billing.manage",
  AI_USE: "ai.use",
  ANALYTICS_VIEW: "analytics.view",
  MEMBER_INVITE: "member.invite",
  MEMBER_REMOVE: "member.remove",
  RECORDING_DOWNLOAD: "recording.download",
  ADMIN_ACCESS: "admin.access",
  DEPARTMENT_MANAGE: "department.manage",
  TEAM_MANAGE: "team.manage",
  PROJECT_MANAGE: "project.manage",
  WEBHOOK_MANAGE: "webhook.manage",
  API_TOKEN_MANAGE: "api_token.manage",
  FEATURE_FLAG_MANAGE: "feature_flag.manage",
  AUDIT_VIEW: "audit.view",
} as const;

export type PermissionCode = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const ALL_PERMISSIONS: Array<{ code: PermissionCode; name: string; category: string }> = [
  { code: PERMISSIONS.MEETING_CREATE, name: "Create Meetings", category: "meetings" },
  { code: PERMISSIONS.MEETING_DELETE, name: "Delete Meetings", category: "meetings" },
  { code: PERMISSIONS.MEETING_RECORD, name: "Record Meetings", category: "meetings" },
  { code: PERMISSIONS.RECORDING_DOWNLOAD, name: "Download Recordings", category: "meetings" },
  { code: PERMISSIONS.WORKSPACE_MANAGE, name: "Manage Workspaces", category: "workspace" },
  { code: PERMISSIONS.ORGANIZATION_MANAGE, name: "Manage Organization", category: "organization" },
  { code: PERMISSIONS.BILLING_MANAGE, name: "Manage Billing", category: "billing" },
  { code: PERMISSIONS.AI_USE, name: "Use AI Features", category: "ai" },
  { code: PERMISSIONS.ANALYTICS_VIEW, name: "View Analytics", category: "analytics" },
  { code: PERMISSIONS.MEMBER_INVITE, name: "Invite Members", category: "members" },
  { code: PERMISSIONS.MEMBER_REMOVE, name: "Remove Members", category: "members" },
  { code: PERMISSIONS.ADMIN_ACCESS, name: "Admin Panel Access", category: "admin" },
  { code: PERMISSIONS.DEPARTMENT_MANAGE, name: "Manage Departments", category: "structure" },
  { code: PERMISSIONS.TEAM_MANAGE, name: "Manage Teams", category: "structure" },
  { code: PERMISSIONS.PROJECT_MANAGE, name: "Manage Projects", category: "structure" },
  { code: PERMISSIONS.WEBHOOK_MANAGE, name: "Manage Webhooks", category: "integrations" },
  { code: PERMISSIONS.API_TOKEN_MANAGE, name: "Manage API Tokens", category: "integrations" },
  { code: PERMISSIONS.FEATURE_FLAG_MANAGE, name: "Manage Feature Flags", category: "admin" },
  { code: PERMISSIONS.AUDIT_VIEW, name: "View Audit Logs", category: "admin" },
];

/** Default permissions per organization role */
export const ROLE_PERMISSIONS: Record<string, PermissionCode[]> = {
  OWNER: ALL_PERMISSIONS.map((p) => p.code),
  ADMIN: ALL_PERMISSIONS.map((p) => p.code).filter((c) => c !== PERMISSIONS.BILLING_MANAGE),
  MANAGER: [
    PERMISSIONS.MEETING_CREATE,
    PERMISSIONS.MEETING_DELETE,
    PERMISSIONS.MEETING_RECORD,
    PERMISSIONS.WORKSPACE_MANAGE,
    PERMISSIONS.AI_USE,
    PERMISSIONS.ANALYTICS_VIEW,
    PERMISSIONS.MEMBER_INVITE,
    PERMISSIONS.RECORDING_DOWNLOAD,
    PERMISSIONS.DEPARTMENT_MANAGE,
    PERMISSIONS.TEAM_MANAGE,
    PERMISSIONS.PROJECT_MANAGE,
    PERMISSIONS.ADMIN_ACCESS,
    PERMISSIONS.AUDIT_VIEW,
  ],
  MODERATOR: [
    PERMISSIONS.MEETING_CREATE,
    PERMISSIONS.MEETING_RECORD,
    PERMISSIONS.AI_USE,
    PERMISSIONS.ANALYTICS_VIEW,
    PERMISSIONS.RECORDING_DOWNLOAD,
  ],
  MEMBER: [
    PERMISSIONS.MEETING_CREATE,
    PERMISSIONS.AI_USE,
    PERMISSIONS.RECORDING_DOWNLOAD,
  ],
  GUEST: [PERMISSIONS.MEETING_CREATE],
};

export function roleHasPermission(role: string, permission: PermissionCode): boolean {
  const perms = ROLE_PERMISSIONS[role];
  if (!perms) return false;
  return perms.includes(permission);
}

export function isAdminRole(role: string): boolean {
  return role === "OWNER" || role === "ADMIN" || role === "MANAGER";
}
