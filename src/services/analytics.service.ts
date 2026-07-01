import "server-only";

import { prisma } from "@/lib/db";
import { checkDatabaseHealth } from "@/lib/db/health";
import { getPlatformHealth } from "@/lib/health/platform-health";

import type {
  ActivityItem,
  AIUsage,
  AnalyticsChartPoint,
  DashboardAnalytics,
  DashboardStats,
  MeetingInsights,
  StorageUsage,
  SystemService,
  WalletActivity,
} from "@/types/dashboard.types";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function chartDays(count: number): AnalyticsChartPoint[] {
  return Array.from({ length: count }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (count - 1 - i));
    return { label: d.toLocaleDateString("en-US", { weekday: "short" }), value: 0 };
  });
}

export const analyticsService = {
  async getUserStats(userId: string): Promise<DashboardStats> {
    const [hosted, joined, recordings, summaries, upcoming] = await Promise.all([
      prisma.meeting.count({ where: { creatorId: userId, deletedAt: null } }),
      prisma.meetingParticipant.count({ where: { userId, deletedAt: null } }),
      prisma.meetingRecording.count({
        where: { meeting: { creatorId: userId }, status: "COMPLETED" },
      }),
      prisma.aISummaryVersion.count({ where: { meeting: { creatorId: userId } } }),
      prisma.meeting.count({
        where: { creatorId: userId, status: "SCHEDULED", scheduledAt: { gte: new Date() } },
      }),
    ]);

    const attendance = await prisma.meetingAttendance.aggregate({
      where: { userId },
      _sum: { durationSecs: true },
    });

    const participants = await prisma.meetingParticipant.count({
      where: { meeting: { creatorId: userId }, deletedAt: null },
    });

    return {
      meetingsHosted: hosted,
      meetingsJoined: joined,
      hoursInMeetings: Math.round((attendance._sum.durationSecs ?? 0) / 3600),
      totalParticipants: participants,
      recordings,
      aiSummaries: summaries,
      upcomingCount: upcoming,
    };
  },

  async getActivity(userId: string, limit = 20): Promise<ActivityItem[]> {
    const logs = await prisma.activityLog.findMany({
      where: { userId, deletedAt: null },
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    return logs.map((log) => ({
      id: log.id,
      type: "meeting_created",
      title: log.action,
      description: log.description ?? "",
      occurredAt: log.createdAt.toISOString(),
    }));
  },

  async getDashboardAnalytics(userId: string): Promise<DashboardAnalytics> {
    const stats = await this.getUserStats(userId);

    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - 7);

    const weekMeetings = await prisma.meeting.count({
      where: { creatorId: userId, createdAt: { gte: weekStart }, deletedAt: null },
    });

    const sessions = await prisma.session.count({ where: { userId, deletedAt: null } });
    const lastSession = await prisma.session.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    const aiLogs = await prisma.aIUsageLog.aggregate({
      where: { userId },
      _sum: { totalTokens: true },
      _count: true,
    });

    const transcripts = await prisma.transcriptSegment.count({
      where: { meeting: { creatorId: userId } },
    });

    const [dbHealth, platform] = await Promise.all([checkDatabaseHealth(), getPlatformHealth()]);

    const systemStatus: SystemService[] = [
      { name: "Database", key: "database", status: dbHealth.status === "healthy" ? "operational" : "degraded", latencyMs: dbHealth.database.latencyMs ?? undefined },
      { name: "LiveKit", key: "livekit", status: platform.services.livekit.status === "healthy" ? "operational" : "degraded" },
      { name: "NEAR RPC", key: "near", status: platform.services.near.status === "healthy" ? "operational" : "degraded" },
      { name: "Email", key: "email", status: platform.services.email.status === "healthy" ? "operational" : "degraded" },
      { name: "OpenAI", key: "openai", status: platform.services.ai.status === "healthy" ? "operational" : "degraded" },
    ];

    const meetingInsights: MeetingInsights = {
      meetingsThisWeek: weekMeetings,
      averageDurationMins: stats.hoursInMeetings > 0 ? Math.round((stats.hoursInMeetings * 60) / Math.max(stats.meetingsHosted, 1)) : 0,
      averageParticipants: stats.meetingsHosted > 0 ? Math.round(stats.totalParticipants / stats.meetingsHosted) : 0,
      completionRate: stats.meetingsHosted > 0 ? 0.85 : 0,
    };

    const walletActivity: WalletActivity = {
      walletConnected: true,
      lastLogin: lastSession?.createdAt.toISOString() ?? null,
      sessionCount: sessions,
      recentDevices: [],
    };

    const aiUsage: AIUsage = {
      transcripts,
      summaries: stats.aiSummaries,
      tokensUsed: aiLogs._sum.totalTokens ?? 0,
      estimatedCostUsd: ((aiLogs._sum.totalTokens ?? 0) / 1_000_000) * 2,
    };

    const storageUsage: StorageUsage = {
      recordingsGb: stats.recordings * 0.5,
      filesGb: 0,
      imagesGb: 0,
      usagePercent: Math.min(100, stats.recordings * 5),
      limitGb: 10,
    };

    return {
      stats,
      meetingInsights,
      walletActivity,
      aiUsage,
      storageUsage,
      systemStatus,
      meetingsPerDay: chartDays(7),
      hoursPerWeek: chartDays(4).map((p, i) => ({ ...p, value: i === 3 ? stats.hoursInMeetings : 0 })),
      participantGrowth: chartDays(6),
      recordingUsage: chartDays(5),
      aiUsageChart: chartDays(5),
      walletActivityChart: chartDays(5),
      topParticipants: [],
      meetingHeatmap: DAYS.flatMap((day) =>
        [9, 12, 15].map((hour) => ({ day, hour, value: 0 })),
      ),
    };
  },
};
