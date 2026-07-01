export interface TranscriptSegmentView {
  id: string;
  speakerLabel: string;
  content: string;
  startMs: number;
  endMs: number;
  language: string;
  confidence?: number | null;
}

export interface AISummaryView {
  id: string;
  version: number;
  executiveSummary?: string | null;
  detailedSummary?: string | null;
  technicalSummary?: string | null;
  bulletSummary?: string | null;
  timeline?: Array<{ time: string; event: string }> | null;
  keyDecisions?: string[] | null;
  highlights?: string[] | null;
  risks?: string[] | null;
  createdAt: string;
}

export interface ActionItemView {
  id: string;
  title: string;
  description?: string | null;
  owner?: string | null;
  priority: string;
  status: string;
  deadline?: string | null;
  confidence?: number | null;
}

export interface MeetingInsightView {
  id: string;
  speakingTime?: Record<string, number> | null;
  participation?: Record<string, number> | null;
  topics?: string[] | null;
  keywords?: string[] | null;
  importantMoments?: Array<{ time: string; description: string }> | null;
  meetingHealth?: { score: number; notes: string } | null;
  engagementScore?: number | null;
}

export interface AIUsageStatsView {
  totalRequests: number;
  totalTokens: number;
  totalCostUsd: number;
  summaries: number;
  transcripts: number;
}

export interface SearchResultView {
  type: string;
  meetingId: string;
  meetingName: string;
  snippet: string;
  score: number;
}
