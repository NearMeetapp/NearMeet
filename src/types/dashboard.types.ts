export type SystemServiceStatus = "operational" | "degraded" | "down";

export interface DashboardStats {
  meetingsHosted: number;
  meetingsJoined: number;
  hoursInMeetings: number;
  totalParticipants: number;
  recordings: number;
  aiSummaries: number;
  upcomingCount: number;
}

export interface MeetingInsights {
  meetingsThisWeek: number;
  averageDurationMins: number;
  averageParticipants: number;
  completionRate: number;
}

export interface WalletActivity {
  walletConnected: boolean;
  lastLogin: string | null;
  sessionCount: number;
  recentDevices: Array<{ label: string; type: string; lastSeen: string }>;
}

export interface AIUsage {
  transcripts: number;
  summaries: number;
  tokensUsed: number;
  estimatedCostUsd: number;
}

export interface StorageUsage {
  recordingsGb: number;
  filesGb: number;
  imagesGb: number;
  usagePercent: number;
  limitGb: number;
}

export interface SystemService {
  name: string;
  key: string;
  status: SystemServiceStatus;
  latencyMs?: number;
}

export interface DashboardMeeting {
  id: string;
  code: string;
  name: string;
  status: string;
  hostWallet: string;
  hostName: string | null;
  participantCount: number;
  durationSecs: number | null;
  hasRecording: boolean;
  visibility: string;
  scheduledAt: string | null;
  createdAt: string;
  isPinned?: boolean;
}

export interface ActivityItem {
  id: string;
  type:
    | "meeting_created"
    | "meeting_joined"
    | "meeting_left"
    | "wallet_connected"
    | "invitation_sent"
    | "recording_finished"
    | "ai_summary_generated";
  title: string;
  description: string;
  occurredAt: string;
  href?: string;
}

export interface WorkspaceInfo {
  id: string;
  name: string;
  slug: string;
  role: string;
  memberCount: number;
  pendingInvites: number;
  storageUsedGb: number;
  storageLimitGb: number;
  members: Array<{
    id: string;
    displayName: string | null;
    walletAddress: string;
    role: string;
    joinedAt: string;
  }>;
}

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  href?: string | null;
  createdAt: string;
}

export interface AnalyticsChartPoint {
  label: string;
  value: number;
  [key: string]: string | number;
}

export interface DashboardAnalytics {
  stats: DashboardStats;
  meetingInsights: MeetingInsights;
  walletActivity: WalletActivity;
  aiUsage: AIUsage;
  storageUsage: StorageUsage;
  systemStatus: SystemService[];
  meetingsPerDay: AnalyticsChartPoint[];
  hoursPerWeek: AnalyticsChartPoint[];
  participantGrowth: AnalyticsChartPoint[];
  recordingUsage: AnalyticsChartPoint[];
  aiUsageChart: AnalyticsChartPoint[];
  walletActivityChart: AnalyticsChartPoint[];
  topParticipants: Array<{ name: string; count: number }>;
  meetingHeatmap: Array<{ day: string; hour: number; value: number }>;
}

export interface MeetingTemplate {
  id: string;
  name: string;
  description: string;
  icon: string;
  duration: number;
  maxParticipants: number;
  settings: {
    lobbyEnabled: boolean;
    recordingEnabled: boolean;
    chatEnabled: boolean;
  };
}
