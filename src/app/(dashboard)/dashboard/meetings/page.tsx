"use client";

import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { MeetingTable } from "@/components/dashboard/meeting-table";
import { ErrorState } from "@/components/common/error-state";
import { useMeetingsListQuery } from "@/hooks/use-meeting";

export default function MeetingsPage() {
  const { data = [], isLoading, isError, refetch } = useMeetingsListQuery("all");

  if (isError) {
    return (
      <div className="page-container py-8">
        <ErrorState title="Failed to load meetings" message="Could not fetch your meetings." onRetry={() => void refetch()} />
      </div>
    );
  }

  return (
    <div className="page-container space-y-6 py-6 md:py-8">
      <DashboardHeader
        title="Meetings"
        description="Search, filter, and manage all your meetings"
      />
      <MeetingTable data={data} loading={isLoading} />
    </div>
  );
}
