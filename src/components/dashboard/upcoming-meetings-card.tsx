"use client";

import Link from "next/link";
import { Calendar, ChevronRight } from "lucide-react";

import { EmptyState } from "@/components/common/empty-state";
import { LoadingState } from "@/components/common/loading-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { formatDateTime } from "@/utils/date";

import type { MeetingDetail } from "@/types/meeting.types";

interface UpcomingMeetingsCardProps {
  meetings: MeetingDetail[];
  loading?: boolean;
  className?: string;
}

export function UpcomingMeetingsCard({ meetings, loading, className }: UpcomingMeetingsCardProps) {
  return (
    <Card variant="glass" className={cn(className)}>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-base">Upcoming Meetings</CardTitle>
          <CardDescription>Scheduled and active sessions</CardDescription>
        </div>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/calendar">
            View calendar
            <ChevronRight className="ml-1 h-4 w-4" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        {loading ? (
          <LoadingState variant="list" rows={3} />
        ) : meetings.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="No upcoming meetings"
            description="Schedule a meeting to see it here."
            actionLabel="Schedule"
            onAction={() => window.location.assign("/create-meeting?type=scheduled")}
            className="py-6"
          />
        ) : (
          <ul className="space-y-3" role="list">
            {meetings.slice(0, 5).map((m) => (
              <li key={m.id}>
                <Link
                  href={`/dashboard/meetings/${m.id}`}
                  className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-muted/50"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">{m.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {m.scheduledAt ? formatDateTime(m.scheduledAt) : "Instant"} · {m.code}
                    </p>
                  </div>
                  <Badge variant="secondary">{m.status}</Badge>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
