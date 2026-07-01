"use client";

import * as React from "react";
import { Bot, Loader2, Sparkles } from "lucide-react";

import { ActionItemsTable } from "@/components/ai/action-items-table";
import { InsightCards } from "@/components/ai/insight-cards";
import { SummaryCard } from "@/components/ai/summary-card";
import { SummaryHistory } from "@/components/ai/summary-history";
import { TranscriptSearch } from "@/components/ai/transcript-search";
import { TranscriptViewer } from "@/components/ai/transcript-viewer";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useActionItems,
  useAISummary,
  useGenerateActionItems,
  useGenerateInsights,
  useGenerateSummary,
  useMeetingInsights,
  useTranscript,
} from "@/hooks/ai";

interface AISidebarProps {
  meetingId: string;
}

export function AISidebar({ meetingId }: AISidebarProps) {
  const { data: summaryData, isLoading: summaryLoading } = useAISummary(meetingId);
  const generateSummary = useGenerateSummary(meetingId);
  const { data: transcript = [], isLoading: transcriptLoading } = useTranscript(meetingId);
  const { data: insights, isLoading: insightsLoading } = useMeetingInsights(meetingId);
  const generateInsights = useGenerateInsights(meetingId);
  const { data: actionItems = [], isLoading: itemsLoading } = useActionItems(meetingId);
  const generateItems = useGenerateActionItems(meetingId);

  const latest = summaryData?.latest;

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <Bot className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium">NearMeet AI</span>
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={generateSummary.isPending}
            onClick={() => generateSummary.mutate()}
          >
            {generateSummary.isPending ? (
              <Loader2 className="mr-1 h-3 w-3 animate-spin" />
            ) : (
              <Sparkles className="mr-1 h-3 w-3" />
            )}
            Summary
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={generateInsights.isPending}
            onClick={() => generateInsights.mutate()}
          >
            Insights
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={generateItems.isPending}
            onClick={() => generateItems.mutate()}
          >
            Actions
          </Button>
        </div>
      </div>

      <Tabs defaultValue="summary" className="flex min-h-0 flex-1 flex-col">
        <TabsList className="mx-4 mt-2 grid w-auto grid-cols-4">
          <TabsTrigger value="summary" className="text-xs">Summary</TabsTrigger>
          <TabsTrigger value="transcript" className="text-xs">Transcript</TabsTrigger>
          <TabsTrigger value="actions" className="text-xs">Actions</TabsTrigger>
          <TabsTrigger value="insights" className="text-xs">Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="summary" className="flex-1 overflow-auto px-4 pb-4">
          <SummaryCard summary={latest} loading={summaryLoading} />
          <SummaryHistory versions={summaryData?.versions} />
        </TabsContent>

        <TabsContent value="transcript" className="flex-1 overflow-auto px-4 pb-4 space-y-4">
          <TranscriptSearch meetingId={meetingId} />
          <TranscriptViewer segments={transcript} loading={transcriptLoading} />
        </TabsContent>

        <TabsContent value="actions" className="flex-1 overflow-auto px-4 pb-4">
          <ActionItemsTable items={actionItems} loading={itemsLoading} />
        </TabsContent>

        <TabsContent value="insights" className="flex-1 overflow-auto px-4 pb-4">
          <InsightCards insights={insights} loading={insightsLoading} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
