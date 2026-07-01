"use client";

import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { MeetingTable } from "@/components/dashboard/meeting-table";
import { ErrorState } from "@/components/common/error-state";
import { useMeetingsListQuery } from "@/hooks/use-meeting";

export default function MeetingDraftsPage() {
  const { data = [], isLoading, isError, refetch } = useMeetingsListQuery("draft");

  if (isError) {
    return (
      <div className="page-container py-8">
        <ErrorState message="Failed to load drafts" onRetry={() => void refetch()} />
      </div>
    );
  }

  return (
    <div className="page-container space-y-6 py-6 md:py-8">
      <DashboardHeader title="Draft Meetings" description="Continue editing or publish your drafts" />
      <MeetingTable data={data} loading={isLoading} />
    </div>
  );
}
