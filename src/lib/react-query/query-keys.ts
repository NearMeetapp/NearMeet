export const queryKeys = {
  all: ["nearmeet"] as const,

  auth: {
    all: ["nearmeet", "auth"] as const,
    session: () => [...queryKeys.auth.all, "session"] as const,
  },

  profile: {
    all: ["nearmeet", "profile"] as const,
    detail: (walletAddress?: string) =>
      [...queryKeys.profile.all, "detail", walletAddress] as const,
  },

  meetings: {
    all: ["nearmeet", "meetings"] as const,
    lists: () => [...queryKeys.meetings.all, "list"] as const,
    list: (filters: Record<string, unknown> = {}) =>
      [...queryKeys.meetings.lists(), filters] as const,
    details: () => [...queryKeys.meetings.all, "detail"] as const,
    detail: (id: string) => [...queryKeys.meetings.details(), id] as const,
    byCode: (code: string) => [...queryKeys.meetings.all, "code", code] as const,
    upcoming: () => [...queryKeys.meetings.all, "upcoming"] as const,
    history: (page = 1) => [...queryKeys.meetings.all, "history", page] as const,
    favorites: () => [...queryKeys.meetings.all, "favorites"] as const,
    created: () => [...queryKeys.meetings.all, "created"] as const,
    joined: () => [...queryKeys.meetings.all, "joined"] as const,
  },

  analytics: {
    all: ["nearmeet", "analytics"] as const,
    dashboard: () => [...queryKeys.analytics.all, "dashboard"] as const,
    stats: () => [...queryKeys.analytics.all, "stats"] as const,
  },

  notifications: {
    all: ["nearmeet", "notifications"] as const,
    list: () => [...queryKeys.notifications.all, "list"] as const,
    unread: () => [...queryKeys.notifications.all, "unread"] as const,
  },

  enterprise: {
    all: ["nearmeet", "enterprise"] as const,
    organizations: () => [...queryKeys.enterprise.all, "organizations"] as const,
    organization: (id: string) => [...queryKeys.enterprise.all, "organization", id] as const,
    workspaces: (orgId: string) => [...queryKeys.enterprise.all, "workspaces", orgId] as const,
    permissions: (orgId: string) => [...queryKeys.enterprise.all, "permissions", orgId] as const,
    departments: (orgId: string) => [...queryKeys.enterprise.all, "departments", orgId] as const,
    teams: (orgId: string) => [...queryKeys.enterprise.all, "teams", orgId] as const,
    projects: (orgId: string) => [...queryKeys.enterprise.all, "projects", orgId] as const,
    quotas: (orgId: string) => [...queryKeys.enterprise.all, "quotas", orgId] as const,
    branding: (orgId: string) => [...queryKeys.enterprise.all, "branding", orgId] as const,
    analytics: (orgId: string) => [...queryKeys.enterprise.all, "analytics", orgId] as const,
    auditLogs: (orgId: string) => [...queryKeys.enterprise.all, "audit", orgId] as const,
    apiTokens: (orgId: string) => [...queryKeys.enterprise.all, "api-tokens", orgId] as const,
    featureFlags: (orgId: string) => [...queryKeys.enterprise.all, "feature-flags", orgId] as const,
    announcements: (orgId: string) => [...queryKeys.enterprise.all, "announcements", orgId] as const,
    members: (orgId: string) => [...queryKeys.enterprise.all, "members", orgId] as const,
  },

  copilot: {
    all: ["nearmeet", "copilot"] as const,
    conversations: (orgId: string) => [...queryKeys.copilot.all, "conversations", orgId] as const,
    knowledge: (orgId: string) => [...queryKeys.copilot.all, "knowledge", orgId] as const,
    timeline: (orgId: string) => [...queryKeys.copilot.all, "timeline", orgId] as const,
    workflows: (orgId: string) => [...queryKeys.copilot.all, "workflows", orgId] as const,
    workflowRuns: (orgId: string) => [...queryKeys.copilot.all, "workflow-runs", orgId] as const,
    graph: (orgId: string) => [...queryKeys.copilot.all, "graph", orgId] as const,
    tools: (orgId: string) => [...queryKeys.copilot.all, "tools", orgId] as const,
    search: (orgId: string, query: string) =>
      [...queryKeys.copilot.all, "search", orgId, query] as const,
  },

  platform: {
    all: ["nearmeet", "platform"] as const,
    overview: (orgId: string) => [...queryKeys.platform.all, "overview", orgId] as const,
    oauthApps: (orgId: string) => [...queryKeys.platform.all, "oauth-apps", orgId] as const,
    apiKeys: (orgId: string) => [...queryKeys.platform.all, "api-keys", orgId] as const,
    webhooks: (orgId: string) => [...queryKeys.platform.all, "webhooks", orgId] as const,
    marketplace: () => [...queryKeys.platform.all, "marketplace"] as const,
    integrations: (orgId: string) => [...queryKeys.platform.all, "integrations", orgId] as const,
    usage: (orgId: string) => [...queryKeys.platform.all, "usage", orgId] as const,
    logs: (orgId: string) => [...queryKeys.platform.all, "logs", orgId] as const,
  },

  saas: {
    all: ["nearmeet", "saas"] as const,
    subscription: (orgId: string) => [...queryKeys.saas.all, "subscription", orgId] as const,
    usage: (orgId: string) => [...queryKeys.saas.all, "usage", orgId] as const,
    plans: () => [...queryKeys.saas.all, "plans"] as const,
    invoices: (orgId: string) => [...queryKeys.saas.all, "invoices", orgId] as const,
    seats: (orgId: string) => [...queryKeys.saas.all, "seats", orgId] as const,
  },

  platformAdmin: {
    all: ["nearmeet", "platform-admin"] as const,
    metrics: () => [...queryKeys.platformAdmin.all, "metrics"] as const,
    revenue: () => [...queryKeys.platformAdmin.all, "revenue"] as const,
    health: () => [...queryKeys.platformAdmin.all, "health"] as const,
    organizations: () => [...queryKeys.platformAdmin.all, "organizations"] as const,
    subscriptions: () => [...queryKeys.platformAdmin.all, "subscriptions"] as const,
  },

  platformOps: {
    all: ["nearmeet", "platform-ops"] as const,
    health: () => [...queryKeys.platformOps.all, "health"] as const,
    metrics: () => [...queryKeys.platformOps.all, "metrics"] as const,
    regions: () => [...queryKeys.platformOps.all, "regions"] as const,
    queues: () => [...queryKeys.platformOps.all, "queues"] as const,
    workers: () => [...queryKeys.platformOps.all, "workers"] as const,
    cache: () => [...queryKeys.platformOps.all, "cache"] as const,
    storage: () => [...queryKeys.platformOps.all, "storage"] as const,
    runtime: () => [...queryKeys.platformOps.all, "runtime"] as const,
    incidents: () => [...queryKeys.platformOps.all, "incidents"] as const,
    maintenance: () => [...queryKeys.platformOps.all, "maintenance"] as const,
  },
} as const;
