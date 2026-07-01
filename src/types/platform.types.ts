export type PlatformAuthContext = {
  type: "api_key" | "oauth" | "session";
  userId?: string;
  organizationId?: string;
  scopes: string[];
  keyPrefix?: string;
};

export type PlatformApiResponse<T> = {
  data: T;
  meta?: {
    page?: number;
    pageSize?: number;
    total?: number;
    hasMore?: boolean;
  };
};

export type OAuthAppSummary = {
  id: string;
  name: string;
  clientId: string;
  redirectUris: string[];
  scopes: string[];
  status: string;
  createdAt: string;
};

export type PublicApiKeySummary = {
  id: string;
  name: string;
  prefix: string;
  keyType: string;
  scopes: string[];
  lastUsedAt?: string | null;
  expiresAt?: string | null;
  revokedAt?: string | null;
  createdAt: string;
};

export type DeveloperAppSummary = {
  id: string;
  name: string;
  slug: string;
  status: string;
  description?: string;
  createdAt: string;
};

export type MarketplaceListingSummary = {
  id: string;
  pluginId: string;
  title: string;
  summary: string;
  category: string;
  pluginSlug: string;
  installCount: number;
  isFeatured: boolean;
};

export type IntegrationSummary = {
  id: string;
  slug: string;
  name: string;
  provider: string;
  description?: string;
  isActive: boolean;
  connected?: boolean;
  status?: string;
};

export type WebhookDeliverySummary = {
  id: string;
  eventType: string;
  status: string;
  attempts: number;
  responseCode?: number | null;
  deliveredAt?: string | null;
  createdAt: string;
};

export type PlatformEventType =
  | "MeetingCreated"
  | "MeetingStarted"
  | "MeetingEnded"
  | "OrganizationCreated"
  | "WorkspaceCreated"
  | "UserInvited"
  | "RecordingFinished"
  | "AISummaryGenerated"
  | "ActionItemsCreated"
  | "InvitationAccepted"
  | "WorkflowCompleted"
  | "PluginInstalled"
  | "WebhookReceived";

export const PLATFORM_WEBHOOK_EVENTS = [
  "meeting.started",
  "meeting.ended",
  "recording.ready",
  "ai.summary.generated",
  "action_items.created",
  "workspace.created",
  "organization.created",
  "user.joined",
  "invitation.accepted",
  "workflow.completed",
  "plugin.installed",
] as const;

export const OAUTH_SCOPES = [
  "read:organizations",
  "write:organizations",
  "read:meetings",
  "write:meetings",
  "read:users",
  "read:analytics",
  "read:ai",
  "write:webhooks",
] as const;
