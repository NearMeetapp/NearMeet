"use client";

import { memo } from "react";
import Link from "next/link";
import { ChevronRight, Users } from "lucide-react";

import {
  ConnectionIndicator,
  LiveIndicator,
  MeetingStatusBadge,
} from "@/components/meeting/status/connection-indicator";
import { MeetingClock, MeetingDuration } from "@/components/meeting/status/meeting-duration";
import { ExperienceRecordingIndicator } from "@/components/meeting/experience/recording/recording-banner";
import { useMeetingRoomStore } from "@/stores/meeting-room.store";
import { cn } from "@/lib/utils";

export const MeetingTitle = memo(function MeetingTitle({ className }: { className?: string }) {
  const title = useMeetingRoomStore((s) => s.meetingTitle);
  return <h1 className={cn("truncate text-sm font-semibold sm:text-base", className)}>{title}</h1>;
});

export const MeetingBreadcrumb = memo(function MeetingBreadcrumb() {
  const code = useMeetingRoomStore((s) => s.meetingCode);
  return (
    <nav aria-label="Breadcrumb" className="hidden items-center gap-1 text-xs text-muted-foreground md:flex">
      <Link href="/dashboard" className="hover:text-foreground">
        Dashboard
      </Link>
      <ChevronRight className="h-3 w-3" aria-hidden />
      <span>Meeting</span>
      {code && (
        <>
          <ChevronRight className="h-3 w-3" aria-hidden />
          <span className="font-mono">{code}</span>
        </>
      )}
    </nav>
  );
});

export interface MeetingHeaderProps {
  className?: string;
}

export const MeetingHeader = memo(function MeetingHeader({ className }: MeetingHeaderProps) {
  const visible = useMeetingRoomStore((s) => s.headerVisible);
  const code = useMeetingRoomStore((s) => s.meetingCode);
  const durationSecs = useMeetingRoomStore((s) => s.durationSecs);
  const connectionState = useMeetingRoomStore((s) => s.connectionState);
  const participantCount = useMeetingRoomStore((s) => s.participantCount);
  const isLive = useMeetingRoomStore((s) => s.isLive);
  const isLocked = useMeetingRoomStore((s) => s.isLocked);
  const meetingStatus = useMeetingRoomStore((s) => s.meetingStatus);

  if (!visible) return null;

  return (
    <header
      className={cn(
        "glass-navbar flex shrink-0 items-center justify-between gap-4 px-4 py-3",
        className,
      )}
    >
      <div className="min-w-0 flex-1">
        <MeetingBreadcrumb />
        <MeetingTitle />
        <div className="mt-1 flex flex-wrap items-center gap-2">
          {code && (
            <span className="font-mono text-xs text-muted-foreground">{code}</span>
          )}
          <MeetingStatusBadge status={meetingStatus} locked={isLocked} />
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3">
        <MeetingDuration seconds={durationSecs} className="hidden sm:inline" />
        <MeetingClock className="hidden lg:inline" />
        <ConnectionIndicator state={connectionState} />
        {isLive && <LiveIndicator />}
        <ExperienceRecordingIndicator />
        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
          <Users className="h-3.5 w-3.5" aria-hidden />
          {participantCount}
        </span>
      </div>
    </header>
  );
});
